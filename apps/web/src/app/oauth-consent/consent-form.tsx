"use client";

import { useState } from "react";
import { authClient } from "../../auth/client.ts";

export function ConsentForm({ query }: { query: string }) {
	const [pending, setPending] = useState(false);
	const [error, setError] = useState(false);

	async function decide(accept: boolean) {
		setPending(true);
		setError(false);
		try {
			const result = await authClient.$fetch("/oauth2/consent", {
				method: "POST",
				body: { accept, oauth_query: query },
			});
			if (result.error) setError(true);
		} catch {
			setError(true);
		} finally {
			setPending(false);
		}
	}

	return (
		<div className="auth-form">
			<button disabled={pending} onClick={() => decide(true)} type="button">
				Autorizar
			</button>
			<button disabled={pending} onClick={() => decide(false)} type="button">
				Recusar
			</button>
			{error && <p role="alert">Não foi possível concluir o pedido de autorização.</p>}
		</div>
	);
}
