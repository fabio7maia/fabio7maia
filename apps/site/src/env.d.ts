interface BlogWebService {
	fetch(request: Request): Promise<Response>;
}

declare module "cloudflare:workers" {
	export const env: {
		BLOG_WEB?: BlogWebService;
		BLOG_WEB_URL?: string;
	};
}

declare namespace App {
	interface Locals {
		blogWebUrl: string;
		blogWeb?: BlogWebService;
	}
}
