import assert from "node:assert/strict";
import { test } from "node:test";
import { formatNotification } from "../src/contact/format.ts";
import { sendTelegramMessage, TelegramError, telegramMaxText } from "../src/contact/telegram.ts";

const botToken = "123456:TEST-TOKEN-NOT-REAL";

function input(fetchImpl: typeof fetch, text = "olá") {
	return { botToken, chatId: "42", text, fetch: fetchImpl };
}

test("posts to sendMessage with plain text and link previews disabled", async () => {
	const calls: { url: string; body: Record<string, unknown> }[] = [];
	const fake: typeof fetch = async (url, init) => {
		calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
		return Response.json({ ok: true, result: {} });
	};
	await sendTelegramMessage(input(fake));
	assert.equal(calls[0]?.url, `https://api.telegram.org/bot${botToken}/sendMessage`);
	assert.deepEqual(calls[0]?.body, {
		chat_id: "42",
		text: "olá",
		link_preview_options: { is_disabled: true },
	});
	assert.equal("parse_mode" in (calls[0]?.body ?? {}), false);
});

test("ok:false becomes a TelegramError with code and description", async () => {
	const fake: typeof fetch = async () =>
		Response.json(
			{ ok: false, error_code: 400, description: "Bad Request: chat not found" },
			{ status: 400 },
		);
	await assert.rejects(sendTelegramMessage(input(fake)), (error: unknown) => {
		assert.ok(error instanceof TelegramError);
		assert.equal(error.code, 400);
		assert.equal(error.message, "Bad Request: chat not found");
		return true;
	});
});

test("errors never contain the token or URL", async () => {
	const leaky: typeof fetch = async (url) => {
		throw new TypeError(`fetch failed for ${String(url)}`);
	};
	await assert.rejects(sendTelegramMessage(input(leaky)), (error: unknown) => {
		assert.ok(error instanceof TelegramError);
		assert.doesNotMatch(String(error.message), /TEST-TOKEN|api\.telegram\.org/);
		assert.equal(error.cause, undefined);
		return true;
	});
	const garbage: typeof fetch = async () => new Response("<html>", { status: 502 });
	await assert.rejects(sendTelegramMessage(input(garbage)), TelegramError);
	const wrongShape: typeof fetch = async () => Response.json({ nope: true });
	await assert.rejects(sendTelegramMessage(input(wrongShape)), TelegramError);
});

test("refuses text above the Telegram limit", async () => {
	const never: typeof fetch = async () => {
		throw new Error("must not be called");
	};
	await assert.rejects(
		sendTelegramMessage(input(never, "x".repeat(telegramMaxText + 1))),
		TelegramError,
	);
});

test("format fits the limit and keeps sender and kind", () => {
	const text = formatNotification({
		name: "Ana",
		email: "ana@example.com",
		kind: "sugestao",
		message: "y".repeat(5_000),
	});
	assert.ok(text.length <= telegramMaxText);
	assert.match(text, /Sugestão de artigo/);
	assert.match(text, /Ana <ana@example\.com>/);
});
