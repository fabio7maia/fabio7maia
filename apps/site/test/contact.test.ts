import assert from "node:assert/strict";
import { test } from "node:test";
import { ContactDeliveryError, submitContact } from "../src/lib/contact.ts";

type Handler = (request: Request) => Promise<Response>;

function localsWith(handler: Handler, seen: Request[] = [], token = "secret"): App.Locals {
	// contact.ts only reads the blog and contact fields; cfContext belongs to the Astro adapter.
	return {
		blogWebUrl: "http://web.test",
		contactIngestToken: token,
		blogWeb: {
			fetch: async (request: Request) => {
				seen.push(request);
				return handler(request);
			},
		},
	} as App.Locals;
}

const submission = {
	name: "Ana",
	email: "ana@example.com",
	kind: "contacto",
	message: "Uma mensagem de teste.",
	clientIp: "203.0.113.7",
	turnstileToken: "tok",
} as const;

test("submitContact posts JSON with the ingest token and returns sent on 201", async () => {
	const seen: Request[] = [];
	const result = await submitContact(
		localsWith(async () => Response.json({ id: "x" }, { status: 201 }), seen),
		submission,
	);
	assert.deepEqual(result, { status: "sent" });
	const request = seen[0];
	assert.equal(request?.method, "POST");
	assert.equal(new URL(request?.url ?? "").pathname, "/api/public/contact");
	assert.equal(request?.headers.get("x-contact-ingest-token"), "secret");
	assert.equal(request?.headers.get("content-type"), "application/json");
	assert.deepEqual(await request?.json(), submission);
});

test("submitContact maps 400 invalid to field errors", async () => {
	const result = await submitContact(
		localsWith(async () =>
			Response.json({ error: "invalid", fields: { email: ["bad"] } }, { status: 400 }),
		),
		submission,
	);
	assert.deepEqual(result, { status: "invalid", fields: { email: ["bad"] } });
});

test("submitContact maps 400 turnstile and 429", async () => {
	assert.deepEqual(
		await submitContact(
			localsWith(async () => Response.json({ error: "turnstile" }, { status: 400 })),
			submission,
		),
		{ status: "turnstile" },
	);
	assert.deepEqual(
		await submitContact(
			localsWith(async () => Response.json({ error: "rate_limited" }, { status: 429 })),
			submission,
		),
		{ status: "rate_limited" },
	);
});

test("submitContact throws on 401, 5xx and unexpected statuses", async () => {
	for (const status of [401, 500, 502, 503, 404, 413]) {
		await assert.rejects(
			submitContact(
				localsWith(async () => new Response("{}", { status })),
				submission,
			),
			(error: unknown) => error instanceof ContactDeliveryError && error.status === status,
		);
	}
});

test("submitContact throws on a malformed 400 body instead of guessing", async () => {
	await assert.rejects(
		submitContact(
			localsWith(async () => new Response("nope", { status: 400 })),
			submission,
		),
	);
});

test("submitContact throws when the ingest token is missing", async () => {
	const locals = localsWith(async () => Response.json({ id: "x" }, { status: 201 }));
	delete locals.contactIngestToken;
	await assert.rejects(submitContact(locals, submission), /CONTACT_INGEST_TOKEN/);
});
