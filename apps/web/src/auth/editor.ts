import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loadEnv } from "../env/load.ts";
import { getAuth } from "./server.ts";

export async function requireEditor() {
	const requestHeaders = await headers();
	const session = await getAuth().api.getSession({ headers: requestHeaders });
	if (!session || session.user.email !== loadEnv().EDITOR_EMAIL?.toLowerCase()) {
		redirect("/sign-in");
	}
	return session.user;
}
