import { verifyOAuthQueryParams } from "@better-auth/oauth-provider";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { requireEditor } from "../../auth/editor.ts";
import { oauthClient } from "../../db/auth-schema.ts";
import { getDb } from "../../db/client.ts";
import { loadEnv } from "../../env/load.ts";
import "../sign-in/auth.css";
import { ConsentForm } from "./consent-form.tsx";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Autorizar agente editorial" };

export default async function OAuthConsentPage({ searchParams }: PageProps<"/oauth-consent">) {
	await requireEditor();
	const query = new URLSearchParams();
	for (const [key, values] of Object.entries(await searchParams)) {
		for (const value of Array.isArray(values) ? values : values ? [values] : []) {
			query.append(key, value);
		}
	}

	const secret = loadEnv().BETTER_AUTH_SECRET;
	const clientId = query.get("client_id");
	const validQuery = secret && clientId && (await verifyOAuthQueryParams(query.toString(), secret));
	const client = validQuery
		? await getDb().select().from(oauthClient).where(eq(oauthClient.clientId, clientId)).get()
		: undefined;

	return (
		<main className="auth-page">
			<section className="auth-panel" aria-labelledby="oauth-consent-title">
				<h1 id="oauth-consent-title">Autorizar agente editorial</h1>
				{client && !client.disabled ? (
					<>
						<p>
							O cliente <strong>{client.name ?? client.clientId}</strong> pede acesso para submeter
							artigos, ler pedidos de revisão e entregar novas versões.
						</p>
						<ConsentForm query={query.toString()} />
					</>
				) : (
					<p>O pedido de autorização é inválido ou expirou.</p>
				)}
			</section>
		</main>
	);
}
