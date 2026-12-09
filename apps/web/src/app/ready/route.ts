import { sql } from "drizzle-orm";
import { getDb } from "../../db/client.ts";
import { readiness } from "../../operational/readiness.ts";

export const dynamic = "force-dynamic";

export function GET(): Promise<Response> {
	return readiness(() =>
		getDb().get(sql`SELECT EXISTS(SELECT 1 FROM "user"), EXISTS(SELECT 1 FROM publications)`),
	);
}
