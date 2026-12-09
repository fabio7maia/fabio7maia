import assert from "node:assert/strict";
import { test } from "node:test";
import { checkBlogReadiness, findPost, listPosts } from "../src/lib/posts.ts";

type Handler = (request: Request) => Promise<Response>;

function localsWith(handler: Handler, seen: Request[] = []): App.Locals {
	// posts.ts only reads the blog fields; cfContext belongs to the Astro adapter.
	return {
		blogWebUrl: "http://web.test",
		blogWeb: {
			fetch: async (request: Request) => {
				seen.push(request);
				return handler(request);
			},
		},
	} as App.Locals;
}

const summary = {
	slug: "ola-mundo",
	title: "Olá",
	summary: "Resumo",
	publishedAt: "2026-12-09T10:00:00.000Z",
};

test("checkBlogReadiness resolves on 200 and asks /ready for JSON", async () => {
	const seen: Request[] = [];
	await checkBlogReadiness(localsWith(async () => Response.json({ status: "ready" }), seen));
	assert.equal(new URL(seen[0]?.url ?? "").pathname, "/ready");
	assert.equal(seen[0]?.headers.get("accept"), "application/json");
});

test("checkBlogReadiness rejects on 503", async () => {
	await assert.rejects(
		checkBlogReadiness(localsWith(async () => new Response("{}", { status: 503 }))),
		/503/,
	);
});

test("listPosts returns the published posts", async () => {
	const posts = await listPosts(localsWith(async () => Response.json({ posts: [summary] })));
	assert.equal(posts.length, 1);
	assert.equal(posts[0]?.slug, "ola-mundo");
});

test("listPosts rejects on invalid JSON instead of returning an empty list", async () => {
	await assert.rejects(listPosts(localsWith(async () => new Response("not json"))));
});

test("listPosts rejects on a non-OK status", async () => {
	await assert.rejects(
		listPosts(localsWith(async () => new Response("{}", { status: 500 }))),
		/500/,
	);
});

test("findPost returns null on 404 and rejects on 500", async () => {
	assert.equal(
		await findPost(
			localsWith(async () => new Response("{}", { status: 404 })),
			"x",
		),
		null,
	);
	await assert.rejects(
		findPost(
			localsWith(async () => new Response("{}", { status: 500 })),
			"x",
		),
		/500/,
	);
});

test("findPost encodes the slug", async () => {
	const seen: Request[] = [];
	await findPost(
		localsWith(async () => new Response("{}", { status: 404 }), seen),
		"a/b c",
	);
	assert.equal(new URL(seen[0]?.url ?? "").pathname, "/api/public/posts/a%2Fb%20c");
});
