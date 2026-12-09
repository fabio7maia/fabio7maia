import assert from "node:assert/strict";
import { test } from "node:test";
import type { D1Database } from "@cloudflare/workers-types";
import { createAuth } from "../src/auth/config.ts";

const env = {
	BETTER_AUTH_URL: "http://localhost:3001",
	BETTER_AUTH_SECRET: "x".repeat(32),
	EDITOR_EMAIL: "editor@example.com",
};
const database = {} as D1Database;

test("public sign-up is disabled", () => {
	const auth = createAuth(database, env);
	assert.equal(auth.options.emailAndPassword?.disableSignUp, true);
	assert.ok(auth.options.disabledPaths?.includes("/sign-up/email"));
});

test("createAuth throws without a secret", () => {
	assert.throws(
		() => createAuth(database, { ...env, BETTER_AUTH_SECRET: undefined }),
		/BETTER_AUTH_SECRET/,
	);
});
