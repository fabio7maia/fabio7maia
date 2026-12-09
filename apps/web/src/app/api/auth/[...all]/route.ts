import { getAuth } from "../../../../auth/server.ts";

export const dynamic = "force-dynamic";

export function GET(request: Request): Promise<Response> {
	return getAuth().handler(request);
}

export const POST = GET;
