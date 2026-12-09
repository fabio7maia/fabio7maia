import { oauthProvider } from "@better-auth/oauth-provider";
import type { D1Database } from "@cloudflare/workers-types";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { jwt } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../db/auth-schema.ts";
import type { Env } from "../env/index.ts";

export const agentScope = "posts:write";
export const agentScopes = [agentScope, "offline_access"] as const;

export function getAgentResource(origin: string): string {
	return new URL("/mcp", origin).href;
}

export function createAuth(
	database: D1Database,
	env: Pick<Env, "BETTER_AUTH_URL" | "BETTER_AUTH_SECRET" | "EDITOR_EMAIL">,
) {
	if (!env.BETTER_AUTH_SECRET || !env.EDITOR_EMAIL) {
		throw new Error("Editorial authentication requires BETTER_AUTH_SECRET and EDITOR_EMAIL");
	}

	const origin = env.BETTER_AUTH_URL;
	const resource = getAgentResource(origin);

	return betterAuth({
		baseURL: origin,
		secret: env.BETTER_AUTH_SECRET,
		database: drizzleAdapter(drizzle(database), {
			provider: "sqlite",
			schema,
			transaction: false,
		}),
		emailAndPassword: {
			enabled: true,
			disableSignUp: true,
			minPasswordLength: 12,
		},
		disabledPaths: ["/sign-up/email", "/change-email", "/update-user", "/token"],
		advanced: {
			useSecureCookies: origin.startsWith("https:"),
			ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
		},
		rateLimit: { enabled: true, storage: "database" },
		plugins: [
			jwt({
				disableSettingJwtHeader: true,
				jwt: {
					issuer: origin,
				},
			}),
			oauthProvider({
				loginPage: "/sign-in",
				consentPage: "/oauth-consent",
				scopes: [...agentScopes],
				grantTypes: ["authorization_code", "refresh_token"],
				accessTokenExpiresIn: 300,
				resources: [
					{ identifier: resource, name: "Blog de Fábio Maia", allowedScopes: [...agentScopes] },
				],
				allowDynamicClientRegistration: true,
				allowUnauthenticatedClientRegistration: true,
				clientRegistrationDefaultResources: [resource],
				validateRedirectUri: (uri, registeredUris) => registeredUris.includes(uri),
				clientPrivileges: () => false,
				resourcePrivileges: () => false,
				silenceWarnings: { oauthAuthServerConfig: true },

				clientRegistrationDefaultScopes: [...agentScopes],
				clientRegistrationRequirePKCE: true,
				clientRegistrationDefaultApplicationType: "infer",
			}),
		],
	});
}
