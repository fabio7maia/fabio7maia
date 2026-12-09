import { oauthProviderResourceClient } from "@better-auth/oauth-provider/resource-client";
import { isAPIError } from "better-auth/api";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { oauthClient, user } from "../db/auth-schema.ts";
import { getDb } from "../db/client.ts";
import { loadEnv } from "../env/load.ts";
import { agentScope, getAgentResource } from "./config.ts";
import { getAuth } from "./server.ts";

const identitySchema = z.object({
	sub: z.string().min(1),
	azp: z.string().min(1),
});

export function getAgentMetadataUrl(origin: string): string {
	return new URL("/.well-known/oauth-protected-resource/mcp", origin).href;
}

function unauthorized(origin: string): Response {
	return Response.json(
		{ error: "invalid_token" },
		{
			status: 401,
			headers: { "WWW-Authenticate": `Bearer resource_metadata="${getAgentMetadataUrl(origin)}"` },
		},
	);
}

export async function authenticateAgent(request: Request) {
	const env = loadEnv();
	const origin = env.BETTER_AUTH_URL;
	const authorization = request.headers.get("authorization");
	if (!authorization || !/^Bearer [^\s]+$/i.test(authorization)) {
		return { ok: false as const, response: unauthorized(origin) };
	}

	const auth = getAuth();
	const resource = oauthProviderResourceClient(auth).getActions();
	let verified: Awaited<ReturnType<typeof resource.verifyBearerToken>>;
	try {
		verified = await resource.verifyBearerToken(authorization.slice(7), {
			verifyOptions: {
				issuer: origin,
				audience: getAgentResource(origin),
				typ: "at+jwt",
				requiredClaims: ["sub", "azp", "exp"],
			},
			requiredScopes: [agentScope],
		});
	} catch (error) {
		if (!isAPIError(error) || ![401, 403].includes(error.statusCode)) throw error;
		return {
			ok: false as const,
			response: Response.json(error.body, { status: error.statusCode, headers: error.headers }),
		};
	}

	const claims = identitySchema.safeParse(verified);
	if (!claims.success || !env.EDITOR_EMAIL) {
		return { ok: false as const, response: unauthorized(origin) };
	}

	const { azp: clientId, sub: subject } = claims.data;
	const db = getDb();
	const [client, editor] = await Promise.all([
		db
			.select({ disabled: oauthClient.disabled })
			.from(oauthClient)
			.where(eq(oauthClient.clientId, clientId))
			.get(),
		db
			.select({ id: user.id })
			.from(user)
			.where(and(eq(user.id, subject), eq(user.email, env.EDITOR_EMAIL.toLowerCase())))
			.get(),
	]);
	if (!client || client.disabled || !editor) {
		return { ok: false as const, response: unauthorized(origin) };
	}
	return { ok: true as const, identity: { clientId, subject } };
}
