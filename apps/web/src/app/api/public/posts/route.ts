import { listPublishedPosts } from "../../../../editorial/repository.ts";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
	return Response.json(
		{ posts: await listPublishedPosts() },
		{ headers: { "Cache-Control": "no-store" } },
	);
}
