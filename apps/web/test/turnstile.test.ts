import assert from "node:assert/strict";
import { test } from "node:test";
import {
	TurnstileUnavailable,
	turnstileVerifyUrl,
	verifyTurnstile,
} from "../src/contact/turnstile.ts";

// Cloudflare's documented dummy secret keys; they only accept the dummy token.
const passingSecret = "1x0000000000000000000000000000000AA";
const failingSecret = "2x0000000000000000000000000000000AA";

function input(fetchImpl: typeof fetch, secret = passingSecret) {
	return { secret, token: "XXXX.DUMMY.TOKEN.XXXX", remoteIp: "203.0.113.7", fetch: fetchImpl };
}

test("sends secret, response and remoteip to siteverify", async () => {
	const calls: { url: string; body: unknown }[] = [];
	const fake: typeof fetch = async (url, init) => {
		calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
		return Response.json({ success: true, "error-codes": [] });
	};
	assert.deepEqual(await verifyTurnstile(input(fake)), { success: true });
	assert.equal(calls[0]?.url, turnstileVerifyUrl);
	assert.deepEqual(calls[0]?.body, {
		secret: passingSecret,
		response: "XXXX.DUMMY.TOKEN.XXXX",
		remoteip: "203.0.113.7",
	});
});

test("a refused token is a result with the error codes", async () => {
	const fake: typeof fetch = async () =>
		Response.json({ success: false, "error-codes": ["invalid-input-response"] });
	assert.deepEqual(await verifyTurnstile(input(fake, failingSecret)), {
		success: false,
		errorCodes: ["invalid-input-response"],
	});
});

test("network failures, 5xx and malformed bodies throw", async () => {
	const down: typeof fetch = async () => {
		throw new TypeError("fetch failed");
	};
	await assert.rejects(verifyTurnstile(input(down)), TurnstileUnavailable);
	const serverError: typeof fetch = async () => new Response("oops", { status: 502 });
	await assert.rejects(verifyTurnstile(input(serverError)), TurnstileUnavailable);
	const notJson: typeof fetch = async () => new Response("<html>", { status: 200 });
	await assert.rejects(verifyTurnstile(input(notJson)), TurnstileUnavailable);
	const wrongShape: typeof fetch = async () => Response.json({ hello: "world" });
	await assert.rejects(verifyTurnstile(input(wrongShape)), TurnstileUnavailable);
});
