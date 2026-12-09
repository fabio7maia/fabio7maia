import type { APIRoute } from "astro";
import { checkBlogReadiness } from "../lib/posts.ts";

export const GET: APIRoute = async ({ locals }) => {
	try {
		await checkBlogReadiness(locals);
		return Response.json({ status: "ready" });
	} catch (error) {
		console.error("The published articles API is unavailable", error);
		return Response.json({ status: "unavailable" }, { status: 503 });
	}
};
