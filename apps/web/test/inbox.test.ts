import assert from "node:assert/strict";
import { test } from "node:test";
import {
	applyInboxAction,
	effectiveNotificationState,
	type InboxMessage,
	type InboxRepository,
	stalePendingMs,
} from "../src/contact/inbox.ts";

const id = "6f1c2f0e-8f5a-4c3e-9a55-0d6f1e1c2a11";
const now = new Date("2026-12-09T12:00:00.000Z");

function row(overrides: Partial<InboxMessage> = {}): InboxMessage {
	return {
		id,
		kind: "contacto",
		name: "Ana",
		email: "ana@example.com",
		message: "Olá, gostava de falar consigo.",
		state: "nova",
		ipHash: null,
		notificationState: "failed",
		notificationError: "boom",
		notifiedAt: null,
		createdAt: "2026-12-09T11:00:00.000Z",
		updatedAt: "2026-12-09T11:00:00.000Z",
		...overrides,
	};
}

function setup(initial: InboxMessage | undefined, telegram = true) {
	const store = { row: initial };
	const notifications: { state: string; error: string | null }[] = [];
	const fetchCalls: string[] = [];
	const repository: InboxRepository = {
		async countSince() {
			return 0;
		},
		async insert() {},
		async recordNotification(_id, outcome) {
			notifications.push({ state: outcome.state, error: outcome.error });
		},
		async list() {
			return store.row ? [store.row] : [];
		},
		async get(wanted) {
			return store.row?.id === wanted ? store.row : undefined;
		},
		async countNew() {
			return store.row?.state === "nova" ? 1 : 0;
		},
		async setState(wanted, state, at) {
			if (store.row?.id !== wanted) return false;
			store.row = { ...store.row, state, updatedAt: at };
			return true;
		},
		async remove(wanted) {
			if (store.row?.id !== wanted) return false;
			store.row = undefined;
			return true;
		},
	};
	const deps = {
		repository,
		config: telegram ? { telegramBotToken: "123:TEST", telegramChatId: "42" } : {},
		fetch: (async (input: Parameters<typeof fetch>[0]) => {
			fetchCalls.push(String(input));
			return Response.json({ ok: true });
		}) as typeof fetch,
		now: () => now,
	};
	return { store, notifications, fetchCalls, deps };
}

test("changes the state of a message", async () => {
	const fake = setup(row());
	for (const [action, state] of [
		["mark_read", "lida"],
		["archive", "arquivada"],
		["mark_new", "nova"],
	] as const) {
		const result = await applyInboxAction({ id, action }, fake.deps);
		assert.deepEqual(result, { outcome: "done", deleted: false });
		assert.equal(fake.store.row?.state, state);
	}
	assert.equal(fake.store.row?.updatedAt, now.toISOString());
});

test("deletes a message", async () => {
	const fake = setup(row());
	assert.deepEqual(await applyInboxAction({ id, action: "delete" }, fake.deps), {
		outcome: "done",
		deleted: true,
	});
	assert.equal(fake.store.row, undefined);
});

test("reports an unknown message instead of ignoring it", async () => {
	const fake = setup(undefined);
	for (const action of ["mark_read", "delete", "retry_notification"] as const) {
		assert.deepEqual(await applyInboxAction({ id, action }, fake.deps), { outcome: "not_found" });
	}
});

test("retries a failed notification and records the outcome", async () => {
	const fake = setup(row());
	const result = await applyInboxAction({ id, action: "retry_notification" }, fake.deps);
	assert.deepEqual(result, { outcome: "done", deleted: false });
	assert.equal(fake.fetchCalls.length, 1);
	assert.deepEqual(fake.notifications, [{ state: "sent", error: null }]);
});

test("a failing retry stays visible as failed", async () => {
	const fake = setup(row());
	fake.deps.fetch = (async () =>
		Response.json({ ok: false, error_code: 400, description: "chat not found" })) as typeof fetch;
	await applyInboxAction({ id, action: "retry_notification" }, fake.deps);
	assert.equal(fake.notifications[0]?.state, "failed");
});

test("refuses to retry without Telegram or after success", async () => {
	const unconfigured = setup(row(), false);
	const a = await applyInboxAction({ id, action: "retry_notification" }, unconfigured.deps);
	assert.equal(a.outcome, "conflict");
	assert.equal(unconfigured.fetchCalls.length, 0);

	const sent = setup(row({ notificationState: "sent" }));
	const b = await applyInboxAction({ id, action: "retry_notification" }, sent.deps);
	assert.equal(b.outcome, "conflict");
	assert.equal(sent.fetchCalls.length, 0);
});

test("a notification pending for too long counts as failed", () => {
	const created = new Date(now.getTime() - stalePendingMs - 1_000).toISOString();
	assert.equal(
		effectiveNotificationState({ notificationState: "pending", createdAt: created }, now),
		"failed",
	);
	const recent = new Date(now.getTime() - 1_000).toISOString();
	assert.equal(
		effectiveNotificationState({ notificationState: "pending", createdAt: recent }, now),
		"pending",
	);
	assert.equal(
		effectiveNotificationState({ notificationState: "sent", createdAt: created }, now),
		"sent",
	);
});
