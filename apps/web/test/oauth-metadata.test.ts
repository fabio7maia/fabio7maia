import assert from "node:assert/strict";
import { test } from "node:test";

test("protected resource metadata for the MCP endpoint", async () => {
	process.env.BETTER_AUTH_URL = "http://localhost:3001";
	const { GET } = await import("../src/app/.well-known/oauth-protected-resource/mcp/route.ts");
	const body = await GET().json();
	assert.equal(body.resource, "http://localhost:3001/mcp");
	assert.deepEqual(body.authorization_servers, ["http://localhost:3001"]);
	assert.deepEqual(body.scopes_supported, ["posts:write", "offline_access"]);
});
