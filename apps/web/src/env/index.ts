import { z } from "zod";
import { authEnv } from "./auth.ts";

export const envSchema = z.object(authEnv).superRefine((env, context) => {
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
});

export type Env = z.infer<typeof envSchema>;
