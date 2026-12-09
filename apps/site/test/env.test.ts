import assert from "node:assert/strict";
import { test } from "node:test";
import { loadEnv } from "../src/env/load.ts";

test("BLOG_WEB_URL defaults to the local web origin", () => {
	assert.equal(loadEnv({}).BLOG_WEB_URL, "http://localhost:3001");
});

test("an empty BLOG_WEB_URL counts as unset", () => {
	assert.equal(loadEnv({ BLOG_WEB_URL: "" }).BLOG_WEB_URL, "http://localhost:3001");
});

test("BLOG_WEB_URL accepts https and rejects other protocols", () => {
	assert.equal(
		loadEnv({ BLOG_WEB_URL: "https://web.example.com" }).BLOG_WEB_URL,
		"https://web.example.com",
	);
	assert.throws(() => loadEnv({ BLOG_WEB_URL: "ftp://web.example.com" }), /Invalid environment/);
});
