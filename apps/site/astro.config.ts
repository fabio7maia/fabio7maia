import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";

export default defineConfig({
	output: "server",
	adapter: cloudflare({ imageService: "passthrough" }),
	session: false,
	build: { inlineStylesheets: "always" },
	// Rejects cross-origin form POSTs (CSRF) with 403. On by default; kept explicit on purpose.
	security: { checkOrigin: true },
});
