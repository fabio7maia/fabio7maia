import { oauthProviderAuthServerMetadata } from "@better-auth/oauth-provider";
import { getAuth } from "../../../auth/server.ts";

export const dynamic = "force-dynamic";

export function GET(request: Request): Promise<Response> {
	return oauthProviderAuthServerMetadata(getAuth())(request);
}
