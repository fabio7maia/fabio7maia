import { randomUUID } from "node:crypto";
import { text } from "node:stream/consumers";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { executeAuthSql, sqlString } from "./d1-auth-command.ts";

const remote = process.argv[2] === "--remote";
const args = process.argv.slice(remote ? 3 : 2);
const [email, name] = z
	.tuple([z.email().transform((value) => value.toLowerCase()), z.string().trim().min(1).max(100)])
	.parse(args);
if (process.stdin.isTTY) {
	throw new Error("Pipe the editor's password to this command through standard input");
}

const password = z
	.string()
	.min(12)
	.max(128)
	.parse((await text(process.stdin)).replace(/\r?\n$/, ""));
const passwordHash = await hashPassword(password);
const userId = randomUUID();
const now = Date.now();

await executeAuthSql(
	`INSERT INTO "user" (id, name, email, email_verified, created_at, updated_at)
	VALUES (${sqlString(userId)}, ${sqlString(name)}, ${sqlString(email)}, 1, ${now}, ${now});
	INSERT INTO "account" (id, account_id, provider_id, user_id, password, created_at, updated_at)
	VALUES (${sqlString(randomUUID())}, ${sqlString(userId)}, 'credential', ${sqlString(userId)}, ${sqlString(passwordHash)}, ${now}, ${now});`,
	remote,
);
console.log("Editorial account provisioned.");
