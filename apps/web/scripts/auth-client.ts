import { createHash, randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { agentScopes, getAgentResource } from "../src/auth/config.ts";
import { loadEnv } from "../src/env/load.ts";
import { executeAuthSql, sqlString } from "./d1-auth-command.ts";

const remote = process.argv[2] === "--remote";
const args = process.argv.slice(remote ? 3 : 2);
const clientIdSchema = z.uuid();
const now = Date.now();

if (args[0] === "revoke") {
	const [, clientId] = z.tuple([z.literal("revoke"), clientIdSchema]).parse(args);
	await executeAuthSql(
		`UPDATE oauth_client SET disabled = 1, updated_at = ${now} WHERE client_id = ${sqlString(clientId)};
		DELETE FROM oauth_access_token WHERE client_id = ${sqlString(clientId)};
		DELETE FROM oauth_refresh_token WHERE client_id = ${sqlString(clientId)};`,
		remote,
	);
	console.log("OAuth client revoked.");
} else {
	const [, name, redirect, method] = z
		.tuple([
			z.literal("create"),
			z.string().trim().min(1).max(100),
			z.url(),
			z.enum(["none", "client_secret_basic", "client_secret_post"]),
		])
		.parse(args);
	const callback = new URL(redirect);
	const isLoopback =
		callback.hostname === "127.0.0.1" ||
		callback.hostname === "localhost" ||
		callback.hostname === "[::1]";
	if (
		callback.hash ||
		callback.username ||
		callback.password ||
		(callback.protocol !== "https:" && !(isLoopback && callback.protocol === "http:"))
	) {
		throw new Error(
			"Use an HTTPS callback or an HTTP loopback callback with the precise port and path",
		);
	}

	const { BETTER_AUTH_URL: origin } = loadEnv();
	const resource = sqlString(getAgentResource(origin));
	const scopes = sqlString(JSON.stringify(agentScopes));
	const clientId = randomUUID();
	const secret = method === "none" ? undefined : randomBytes(32).toString("base64url");
	const storedSecret = secret
		? sqlString(createHash("sha256").update(secret).digest("base64url"))
		: "NULL";

	await executeAuthSql(
		`INSERT INTO oauth_resource (id, identifier, name, allowed_scopes, created_at, updated_at)
		VALUES (${sqlString(randomUUID())}, ${resource}, 'Blog de Fábio Maia', ${scopes}, ${now}, ${now})
		ON CONFLICT (identifier) DO NOTHING;
		INSERT INTO oauth_client (id, client_id, client_secret, name, redirect_uris, token_endpoint_auth_method,
			application_type, grant_types, response_types, scopes, require_pkce, skip_consent, created_at, updated_at)
		VALUES (${sqlString(randomUUID())}, ${sqlString(clientId)}, ${storedSecret}, ${sqlString(name)},
			${sqlString(JSON.stringify([redirect]))}, ${sqlString(method)}, '${isLoopback ? "native" : "web"}',
			'["authorization_code","refresh_token"]', '["code"]', ${scopes}, 1, 0, ${now}, ${now});
		INSERT INTO oauth_client_resource (id, client_id, resource_id, created_at)
		VALUES (${sqlString(randomUUID())}, ${sqlString(clientId)}, ${resource}, ${now});`,
		remote,
	);
	console.log(JSON.stringify({ clientId, clientSecret: secret }));
}
