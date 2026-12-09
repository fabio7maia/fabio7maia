import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getContactRepository } from "../../../../contact/repository.ts";
import { handleContactSubmission } from "../../../../contact/submit.ts";
import { loadEnv } from "../../../../env/load.ts";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
	const env = loadEnv();
	return handleContactSubmission(request, {
		config: {
			ingestToken: env.CONTACT_INGEST_TOKEN,
			turnstileSecret: env.TURNSTILE_SECRET_KEY,
			telegramBotToken: env.TELEGRAM_BOT_TOKEN,
			telegramChatId: env.TELEGRAM_CHAT_ID,
			ipHashSecret: env.CONTACT_IP_HASH_SECRET,
		},
		repository: getContactRepository(),
		fetch: (input, init) => fetch(input, init),
		waitUntil: (promise) => getCloudflareContext().ctx.waitUntil(promise),
	});
}
