import { postSlugSchema } from "@fabio7maia/domain";
import { getPublishedPost } from "../../../../../editorial/repository.ts";

export const dynamic = "force-dynamic";

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
	const slug = postSlugSchema.safeParse((await params).slug);
	const post = slug.success ? await getPublishedPost(slug.data) : undefined;
	const headers = { "Cache-Control": "no-store" };
	return post
		? Response.json({ post }, { headers })
		: Response.json({ error: "Artigo não encontrado." }, { status: 404, headers });
}
