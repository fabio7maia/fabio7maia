import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form.tsx";
import "./auth.css";

export const metadata: Metadata = { title: "Entrar na área editorial" };

export default function SignInPage() {
	return (
		<main className="auth-page">
			<section className="auth-panel" aria-labelledby="sign-in-title">
				<h1 id="sign-in-title">Área editorial</h1>
				<SignInForm />
			</section>
		</main>
	);
}
