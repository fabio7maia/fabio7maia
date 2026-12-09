import assert from "node:assert/strict";
import { test } from "node:test";
import { envSchema } from "../src/env/index.ts";

const valid = {
	BETTER_AUTH_URL: "http://localhost:3001",
	BETTER_AUTH_SECRET: "x".repeat(32),
	EDITOR_EMAIL: "editor@example.com",
};

test("accepts a localhost origin", () => {
	assert.equal(envSchema.safeParse(valid).success, true);
});

test("rejects a non-canonical URL", () => {
	assert.equal(
		envSchema.safeParse({ ...valid, BETTER_AUTH_URL: "http://localhost:3001/path" }).success,
		false,
	);
});

test("rejects http outside localhost", () => {
	assert.equal(
		envSchema.safeParse({ ...valid, BETTER_AUTH_URL: "http://example.com" }).success,
		false,
	);
});

test("rejects a short secret", () => {
	assert.equal(envSchema.safeParse({ ...valid, BETTER_AUTH_SECRET: "short" }).success, false);
});

test("rejects an invalid email", () => {
	assert.equal(envSchema.safeParse({ ...valid, EDITOR_EMAIL: "not-an-email" }).success, false);
});

const production = {
	...valid,
	BETTER_AUTH_URL: "https://web.example.com",
	TURNSTILE_SECRET_KEY: "turnstile-secret",
	CONTACT_INGEST_TOKEN: "ingest-token",
	CONTACT_IP_HASH_SECRET: "h".repeat(32),
};

test("contact variables are optional on localhost", () => {
	assert.equal(envSchema.safeParse(valid).success, true);
});

test("outside localhost the contact secrets are required", () => {
	assert.equal(envSchema.safeParse(production).success, true);
	for (const name of ["TURNSTILE_SECRET_KEY", "CONTACT_INGEST_TOKEN", "CONTACT_IP_HASH_SECRET"]) {
		assert.equal(envSchema.safeParse({ ...production, [name]: undefined }).success, false, name);
	}
});

test("rejects a short IP hash secret", () => {
	assert.equal(envSchema.safeParse({ ...valid, CONTACT_IP_HASH_SECRET: "short" }).success, false);
});

test("Telegram token and chat are set together", () => {
	assert.equal(envSchema.safeParse({ ...valid, TELEGRAM_BOT_TOKEN: "t" }).success, false);
	assert.equal(envSchema.safeParse({ ...valid, TELEGRAM_CHAT_ID: "1" }).success, false);
	assert.equal(
		envSchema.safeParse({ ...valid, TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHAT_ID: "1" }).success,
		true,
	);
});
