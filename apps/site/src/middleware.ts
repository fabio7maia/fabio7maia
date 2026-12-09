import { defineMiddleware } from "astro:middleware";
import { env } from "cloudflare:workers";
import { loadEnv } from "./env/load.ts";

export const onRequest = defineMiddleware(({ locals }, next) => {
	const parsed = loadEnv({
		BLOG_WEB_URL: env.BLOG_WEB_URL,
		CONTACT_INGEST_TOKEN: env.CONTACT_INGEST_TOKEN,
		TURNSTILE_SITE_KEY: env.TURNSTILE_SITE_KEY,
		CF_WEB_ANALYTICS_TOKEN: env.CF_WEB_ANALYTICS_TOKEN,
	});
	locals.blogWebUrl = parsed.BLOG_WEB_URL;
	locals.blogWeb = env.BLOG_WEB;
	locals.contactIngestToken = parsed.CONTACT_INGEST_TOKEN;
	locals.turnstileSiteKey = parsed.TURNSTILE_SITE_KEY;
	locals.webAnalyticsToken = parsed.CF_WEB_ANALYTICS_TOKEN;
	return next();
});
