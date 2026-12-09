import assert from "node:assert/strict";
import { test } from "node:test";
import type { ContactRepository, NewContactMessage } from "../src/contact/repository.ts";
import {
	type ContactConfig,
	type ContactDeps,
	globalLimit,
	handleContactSubmission,
	ingestTokenHeader,
	perIpLimit,
} from "../src/contact/submit.ts";

const token = "ingest-token-for-tests";
const body = {
	name: "Ana",
	email: "ana@example.com",
	kind: "contacto",
	message: "Olá, gostava de falar consigo.",
	clientIp: "203.0.113.7",
};
const fullConfig: ContactConfig = {
	ingestToken: token,
	ipHashSecret: "s".repeat(32),
	turnstileSecret: "1x0000000000000000000000000000000AA",
	telegramBotToken: "123456:TEST-TOKEN-NOT-REAL",
	telegramChatId: "42",
};

type Fake = {
	deps: ContactDeps;
	rows: NewContactMessage[];
	notifications: { id: string; state: string; error: string | null }[];
	pending: Promise<unknown>[];
	fetchCalls: string[];
	counts: { ip: number; all: number };
};

function setup(config: ContactConfig, routes: Record<string, () => Response> = {}): Fake {
	const fake: Fake = {
		deps: undefined as never,
		rows: [],
		notifications: [],
		pending: [],
		fetchCalls: [],
		counts: { ip: 0, all: 0 },
	};
	const repository: ContactRepository = {
		async countSince(_since, ipHash) {
			return ipHash === undefined ? fake.counts.all : fake.counts.ip;
		},
		async insert(message) {
			fake.rows.push(message);
		},
		async recordNotification(id, outcome) {
			fake.notifications.push({ id, state: outcome.state, error: outcome.error });
		},
	};
	const fetchImpl: typeof fetch = async (url) => {
		const target = String(url);
		fake.fetchCalls.push(target);
		for (const [fragment, respond] of Object.entries(routes)) {
			if (target.includes(fragment)) return respond();
		}
		throw new Error(`unexpected fetch ${target}`);
	};
	fake.deps = {
		config,
		repository,
		fetch: fetchImpl,
		waitUntil: (promise) => {
			fake.pending.push(promise);
		},
		now: () => new Date("2026-12-09T10:00:00.000Z"),
		randomUUID: () => "0b8f6c1e-5d0e-4c43-9a43-7d0a8f3b1a11",
	};
	return fake;
}

function post(payload: unknown, headers: Record<string, string> = {}): Request {
	return new Request("https://web.example/api/public/contact", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			[ingestTokenHeader]: token,
			...headers,
		},
		body: typeof payload === "string" ? payload : JSON.stringify(payload),
	});
}

const okRoutes = {
	siteverify: () => Response.json({ success: true, "error-codes": [] }),
	"api.telegram.org": () => Response.json({ ok: true, result: {} }),
};

test("201 stores the message, hashes the IP and notifies Telegram afterwards", async () => {
	const fake = setup(fullConfig, okRoutes);
	const response = await handleContactSubmission(post({ ...body, turnstileToken: "t" }), fake.deps);
	assert.equal(response.status, 201);
	assert.deepEqual(await response.json(), { id: "0b8f6c1e-5d0e-4c43-9a43-7d0a8f3b1a11" });
	const row = fake.rows[0];
	assert.equal(row?.notificationState, "pending");
	assert.match(row?.ipHash ?? "", /^[0-9a-f]{64}$/);
	assert.equal(JSON.stringify(row).includes("203.0.113.7"), false);
	await Promise.all(fake.pending);
	assert.deepEqual(fake.notifications, [
		{ id: "0b8f6c1e-5d0e-4c43-9a43-7d0a8f3b1a11", state: "sent", error: null },
	]);
});

test("a Telegram failure keeps 201 and records failed without the token", async (t) => {
	t.mock.method(console, "error", () => undefined);
	const fake = setup(fullConfig, {
		...okRoutes,
		"api.telegram.org": () =>
			Response.json(
				{ ok: false, error_code: 403, description: "Forbidden: bot was blocked" },
				{ status: 403 },
			),
	});
	const response = await handleContactSubmission(post({ ...body, turnstileToken: "t" }), fake.deps);
	assert.equal(response.status, 201);
	await Promise.all(fake.pending);
	assert.equal(fake.notifications[0]?.state, "failed");
	assert.equal(fake.notifications[0]?.error, "Forbidden: bot was blocked");
});

test("without Telegram the row is disabled and nothing is scheduled", async () => {
	const fake = setup({ ingestToken: token });
	const response = await handleContactSubmission(post(body), fake.deps);
	assert.equal(response.status, 201);
	assert.equal(fake.rows[0]?.notificationState, "disabled");
	assert.equal(fake.rows[0]?.ipHash, null);
	assert.equal(fake.pending.length, 0);
	assert.equal(fake.fetchCalls.length, 0);
});

test("401 for a missing or wrong token, 503 when the server has none", async (t) => {
	t.mock.method(console, "error", () => undefined);
	const fake = setup(fullConfig);
	const missing = new Request("https://web.example/", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
	});
	assert.equal((await handleContactSubmission(missing, fake.deps)).status, 401);
	assert.equal(
		(await handleContactSubmission(post(body, { [ingestTokenHeader]: "wrong" }), fake.deps)).status,
		401,
	);
	const unset = setup({});
	assert.equal((await handleContactSubmission(post(body), unset.deps)).status, 503);
	assert.equal(fake.rows.length + unset.rows.length, 0);
});

test("415 for a non-JSON content type", async () => {
	const fake = setup({ ingestToken: token });
	const response = await handleContactSubmission(
		post("name=Ana", { "content-type": "application/x-www-form-urlencoded" }),
		fake.deps,
	);
	assert.equal(response.status, 415);
});

test("413 above 16 KB, with or without content-length", async () => {
	const fake = setup({ ingestToken: token });
	const big = { ...body, message: "x".repeat(17_000) };
	assert.equal((await handleContactSubmission(post(big), fake.deps)).status, 413);
	const chunked = post(JSON.stringify(big));
	chunked.headers.delete("content-length");
	assert.equal((await handleContactSubmission(chunked, fake.deps)).status, 413);
	assert.equal(fake.rows.length, 0);
});

test("400 for malformed JSON and invalid fields", async () => {
	const fake = setup({ ingestToken: token });
	assert.equal((await handleContactSubmission(post("{not json"), fake.deps)).status, 400);
	const response = await handleContactSubmission(post({ ...body, email: "nope" }), fake.deps);
	assert.equal(response.status, 400);
	const payload = (await response.json()) as { error: string; fields: Record<string, unknown> };
	assert.equal(payload.error, "invalid");
	assert.ok("email" in payload.fields);
	assert.equal(fake.rows.length, 0);
});

test("429 with Retry-After at the per-IP and global limits", async () => {
	const perIp = setup(fullConfig, okRoutes);
	perIp.counts.ip = perIpLimit;
	const first = await handleContactSubmission(post({ ...body, turnstileToken: "t" }), perIp.deps);
	assert.equal(first.status, 429);
	assert.equal(first.headers.get("Retry-After"), "3600");
	const overall = setup(fullConfig, okRoutes);
	overall.counts.all = globalLimit;
	const second = await handleContactSubmission(
		post({ ...body, turnstileToken: "t" }),
		overall.deps,
	);
	assert.equal(second.status, 429);
	assert.ok(second.headers.get("Retry-After"));
	assert.equal(perIp.rows.length + overall.rows.length, 0);
	assert.equal(perIp.fetchCalls.length, 0);
});

test("Turnstile: missing or refused token is 400, unreachable is 502", async (t) => {
	t.mock.method(console, "warn", () => undefined);
	t.mock.method(console, "error", () => undefined);
	const missing = setup(fullConfig, okRoutes);
	assert.equal((await handleContactSubmission(post(body), missing.deps)).status, 400);
	const refused = setup(fullConfig, {
		siteverify: () => Response.json({ success: false, "error-codes": ["invalid-input-response"] }),
	});
	const refusedResponse = await handleContactSubmission(
		post({ ...body, turnstileToken: "t" }),
		refused.deps,
	);
	assert.equal(refusedResponse.status, 400);
	assert.deepEqual(await refusedResponse.json(), { error: "turnstile" });
	const down = setup(fullConfig, { siteverify: () => new Response("", { status: 503 }) });
	assert.equal(
		(await handleContactSubmission(post({ ...body, turnstileToken: "t" }), down.deps)).status,
		502,
	);
	assert.equal(missing.rows.length + refused.rows.length + down.rows.length, 0);
});

test("a repository failure propagates instead of becoming a neutral result", async () => {
	const fake = setup({ ingestToken: token });
	fake.deps.repository.insert = async () => {
		throw new Error("D1 down");
	};
	await assert.rejects(handleContactSubmission(post(body), fake.deps), /D1 down/);
});
