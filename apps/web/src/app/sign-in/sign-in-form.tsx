"use client";

import { type FormEvent, useState } from "react";
import { authClient } from "../../auth/client.ts";

export function SignInForm() {
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);

	async function signIn(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const email = data.get("email");
		const password = data.get("password");
		if (typeof email !== "string" || typeof password !== "string") return;

		setError("");
		setPending(true);
		try {
			const result = await authClient.signIn.email({ email, password, callbackURL: "/editorial" });
			if (result.error) {
				setError(
					result.error.status === 401
						? "O email ou a palavra-passe estão incorretos."
						: result.error.status === 429
							? "Demasiadas tentativas. Tenta novamente mais tarde."
							: "Não foi possível iniciar sessão. Tenta novamente.",
				);
				return;
			}
			if (!result.data.redirect) window.location.assign("/editorial");
		} catch {
			setError("A ligação falhou. Tenta novamente.");
		} finally {
			setPending(false);
		}
	}

	return (
		<form className="auth-form" onSubmit={signIn}>
			<label>
				Email
				<input name="email" type="email" autoComplete="username" required />
			</label>
			<label>
				Palavra-passe
				<input name="password" type="password" autoComplete="current-password" required />
			</label>
			<button type="submit" disabled={pending}>
				{pending ? "A entrar…" : "Entrar"}
			</button>
			{error && <p role="alert">{error}</p>}
		</form>
	);
}
