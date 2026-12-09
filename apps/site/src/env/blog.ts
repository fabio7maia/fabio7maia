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
};
