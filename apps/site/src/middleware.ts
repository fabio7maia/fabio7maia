import { defineMiddleware } from "astro:middleware";
import { env } from "cloudflare:workers";
import { loadEnv } from "./env/load.ts";

export const onRequest = defineMiddleware(({ locals }, next) => {
	locals.blogWebUrl = loadEnv({
		BLOG_WEB_URL: env.BLOG_WEB_URL,
	}).BLOG_WEB_URL;
	locals.blogWeb = env.BLOG_WEB;
	return next();
});
