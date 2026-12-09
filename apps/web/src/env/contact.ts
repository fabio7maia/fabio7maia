import { envVar } from "./define.ts";

export const contactEnv = {
	CONTACT_INGEST_TOKEN: envVar({
		kind: "string",
		description:
			"Shared secret the site sends in x-contact-ingest-token to submit contact messages",
	}),
	TURNSTILE_SECRET_KEY: envVar({
		kind: "string",
		description: "Cloudflare Turnstile secret key; without it the challenge is not verified",
	}),
	TELEGRAM_BOT_TOKEN: envVar({
		kind: "string",
		description: "Telegram bot token used to announce new contact messages",
	}),
	TELEGRAM_CHAT_ID: envVar({
		kind: "string",
		description: "Telegram chat that receives the announcements; set together with the bot token",
	}),
	CONTACT_IP_HASH_SECRET: envVar({
		kind: "string",
		description: "Secret of at least 32 characters used to HMAC visitor IPs for rate limiting",
	}),
};
