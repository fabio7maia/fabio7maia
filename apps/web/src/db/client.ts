import type { D1Database } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";

declare global {
	interface CloudflareEnv {
		DB?: D1Database;
	}
}

export function getDatabaseBinding(): D1Database {
	const { DB } = getCloudflareContext().env;
	if (!DB) throw new Error("Missing Cloudflare D1 binding DB");
	return DB;
}

export function getDb() {
	return drizzle(getDatabaseBinding());
}
