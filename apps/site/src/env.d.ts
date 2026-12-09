interface BlogWebService {
	fetch(request: Request): Promise<Response>;
}

declare module "cloudflare:workers" {
	export const env: {
		BLOG_WEB?: BlogWebService;
		BLOG_WEB_URL?: string;
		CONTACT_INGEST_TOKEN?: string;
		TURNSTILE_SITE_KEY?: string;
		CF_WEB_ANALYTICS_TOKEN?: string;
	};
}

declare namespace App {
	interface Locals {
		blogWebUrl: string;
		blogWeb?: BlogWebService;
		contactIngestToken?: string;
		turnstileSiteKey?: string;
		webAnalyticsToken?: string;
	}
}
