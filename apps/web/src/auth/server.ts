import { getDatabaseBinding } from "../db/client.ts";
import { loadEnv } from "../env/load.ts";
import { createAuth } from "./config.ts";

export function getAuth() {
	return createAuth(getDatabaseBinding(), loadEnv());
}
