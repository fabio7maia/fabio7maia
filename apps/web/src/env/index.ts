import { z } from "zod";
import { authEnv } from "./auth.ts";
import { contactEnv } from "./contact.ts";

export const envSchema = z.object({ ...authEnv, ...contactEnv }).superRefine((env, context) => {
	const url = new URL(env.BETTER_AUTH_URL);
	const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
	if (env.BETTER_AUTH_URL !== url.origin || (url.protocol !== "https:" && !isLocal)) {
		context.addIssue({
			code: "custom",
			path: ["BETTER_AUTH_URL"],
			message: "Use a canonical HTTPS origin or a localhost origin",
		});
	}
	if (env.BETTER_AUTH_SECRET && env.BETTER_AUTH_SECRET.length < 32) {
		context.addIssue({
			code: "custom",
			path: ["BETTER_AUTH_SECRET"],
			message: "Use at least 32 characters",
		});
	}
	if (env.EDITOR_EMAIL && !z.email().safeParse(env.EDITOR_EMAIL).success) {
		context.addIssue({ code: "custom", path: ["EDITOR_EMAIL"], message: "Invalid email" });
	}
	if (env.CONTACT_IP_HASH_SECRET && env.CONTACT_IP_HASH_SECRET.length < 32) {
		context.addIssue({
			code: "custom",
			path: ["CONTACT_IP_HASH_SECRET"],
			message: "Use at least 32 characters",
		});
	}
	if ((env.TELEGRAM_BOT_TOKEN === undefined) !== (env.TELEGRAM_CHAT_ID === undefined)) {
		context.addIssue({
			code: "custom",
			path: [env.TELEGRAM_BOT_TOKEN === undefined ? "TELEGRAM_BOT_TOKEN" : "TELEGRAM_CHAT_ID"],
			message: "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID together",
		});
	}
	if (!isLocal) {
		for (const name of [
			"TURNSTILE_SECRET_KEY",
			"CONTACT_INGEST_TOKEN",
			"CONTACT_IP_HASH_SECRET",
		] as const) {
			if (env[name] === undefined) {
				context.addIssue({
					code: "custom",
					path: [name],
					message: "Required outside localhost",
				});
			}
		}
	}
});

export type Env = z.infer<typeof envSchema>;
