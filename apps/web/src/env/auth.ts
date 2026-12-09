import { envVar } from "./define.ts";

export const authEnv = {
	BETTER_AUTH_URL: envVar({
		kind: "url",
		description: "Canonical origin of the editorial Worker",
		default: "http://localhost:3001",
	}),
	BETTER_AUTH_SECRET: envVar({
		kind: "string",
		description: "Secret of at least 32 characters used to protect auth credentials",
	}),
	EDITOR_EMAIL: envVar({
		kind: "string",
		description: "Email address of the sole editorial account",
		example: "editor@example.com",
	}),
};
