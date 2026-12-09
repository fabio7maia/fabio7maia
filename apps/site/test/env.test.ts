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

test("contact variables are optional and empty counts as unset", () => {
	const env = loadEnv({ CONTACT_INGEST_TOKEN: "", TURNSTILE_SITE_KEY: "" });
	assert.equal(env.CONTACT_INGEST_TOKEN, undefined);
	assert.equal(env.TURNSTILE_SITE_KEY, undefined);
	assert.equal(loadEnv({ CONTACT_INGEST_TOKEN: "t" }).CONTACT_INGEST_TOKEN, "t");
});

test("the Web Analytics token is optional and must be alphanumeric", () => {
	assert.equal(loadEnv({ CF_WEB_ANALYTICS_TOKEN: "" }).CF_WEB_ANALYTICS_TOKEN, undefined);
	const token = "0123456789abcdef0123456789abcdef";
	assert.equal(loadEnv({ CF_WEB_ANALYTICS_TOKEN: token }).CF_WEB_ANALYTICS_TOKEN, token);
	assert.throws(
		() => loadEnv({ CF_WEB_ANALYTICS_TOKEN: `${token}'}"><script>` }),
		/Invalid environment/,
	);
});
