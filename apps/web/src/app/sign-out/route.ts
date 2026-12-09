import { getAuth } from "../../auth/server.ts";
import { loadEnv } from "../../env/load.ts";

export async function POST(request: Request): Promise<Response> {
	const origin = loadEnv().BETTER_AUTH_URL;
	if (request.headers.get("origin") !== origin) {
		return Response.json({ error: "forbidden" }, { status: 403 });
	}

	const response = await getAuth().api.signOut({ headers: request.headers, asResponse: true });
	if (!response.ok) return response;

	const headers = new Headers({ Location: new URL("/sign-in", origin).href });
	for (const cookie of response.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
	return new Response(null, { status: 303, headers });
}
