import { publishedPostSchema, publishedPostsSchema } from "@fabio7maia/domain";

function requestWeb(locals: App.Locals, path: string): Promise<Response> {
	const request = new Request(new URL(path, locals.blogWebUrl), {
		headers: { accept: "application/json" },
	});
	return locals.blogWeb ? locals.blogWeb.fetch(request) : fetch(request);
}

export async function checkBlogReadiness(locals: App.Locals) {
	const response = await requestWeb(locals, "/ready");
	if (!response.ok) {
		throw new Error(`Web readiness check failed (HTTP ${response.status})`);
	}
}

export async function listPosts(locals: App.Locals) {
	const response = await requestWeb(locals, "/api/public/posts");
	if (!response.ok) {
		throw new Error(`Reading published articles failed (HTTP ${response.status})`);
	}
	const json: unknown = await response.json();
	return publishedPostsSchema.parse(json).posts;
}

export async function findPost(locals: App.Locals, slug: string) {
	const response = await requestWeb(locals, `/api/public/posts/${encodeURIComponent(slug)}`);
	if (response.status === 404) return null;
	if (!response.ok) {
		throw new Error(`Reading published article failed (HTTP ${response.status})`);
	}
	const json: unknown = await response.json();
	return publishedPostSchema.parse(json).post;
}

export function formatPublicationDate(value: string) {
	return new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeZone: "Europe/Lisbon" }).format(
		new Date(value),
	);
}
