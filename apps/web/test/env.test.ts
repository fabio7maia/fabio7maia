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
