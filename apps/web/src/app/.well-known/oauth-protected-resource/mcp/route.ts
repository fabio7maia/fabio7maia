import { agentScopes, getAgentResource } from "../../../../auth/config.ts";
import { loadEnv } from "../../../../env/load.ts";

export const dynamic = "force-dynamic";

export function GET(): Response {
	const origin = loadEnv().BETTER_AUTH_URL;
	return Response.json({
		resource: getAgentResource(origin),
		authorization_servers: [origin],
		scopes_supported: agentScopes,
		bearer_methods_supported: ["header"],
	});
}
