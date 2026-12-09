import assert from "node:assert/strict";
import { test } from "node:test";
import { readiness } from "../src/operational/readiness.ts";

test("readiness answers 200 when the probe succeeds", async () => {
	const response = await readiness(async () => undefined);
	assert.equal(response.status, 200);
	assert.deepEqual(await response.json(), { status: "ready" });
});

test("readiness answers 503 when the probe throws", async (t) => {
	t.mock.method(console, "error", () => undefined);
	const response = await readiness(async () => {
		throw new Error("D1 down");
	});
	assert.equal(response.status, 503);
	assert.deepEqual(await response.json(), { status: "unavailable" });
});
