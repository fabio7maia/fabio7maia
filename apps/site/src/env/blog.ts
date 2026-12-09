import { envVar } from "./define.ts";

export const blogEnv = {
	BLOG_WEB_URL: envVar({
		kind: "url",
		description: "Local URL of the web app that serves published articles",
		default: "http://localhost:3001",
	}).refine((value) => {
		const url = new URL(value);
		return url.protocol === "http:" || url.protocol === "https:";
	}, "Expected an HTTP or HTTPS URL"),
	CONTACT_INGEST_TOKEN: envVar({
		kind: "string",
		description:
			"Shared secret sent to the web app with each contact message; the form answers 503 without it",
	}),
	TURNSTILE_SITE_KEY: envVar({
		kind: "string",
		description:
			"Public Cloudflare Turnstile site key; the contact form shows the widget only when set",
	}),
};
