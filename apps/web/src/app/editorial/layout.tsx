import Link from "next/link";
import type { ReactNode } from "react";
import { requireEditor } from "../../auth/editor.ts";
import { getInboxRepository } from "../../contact/inbox.ts";

type Props = {
	readonly children: ReactNode;
};

export default async function EditorialLayout({ children }: Props): Promise<ReactNode> {
	await requireEditor();
	const newMessages = await getInboxRepository().countNew();
	return (
		<>
			<a href="#conteudo" className="editorial-skip">
				Saltar para o conteúdo
			</a>
			<header className="editorial-header">
				<div className="editorial-header-inner">
					<Link href="/editorial" className="editorial-brand">
						<span className="editorial-brand-mark" aria-hidden="true">
							FM
						</span>
						<span>
							Editorial <small>Fábio Maia</small>
						</span>
					</Link>
					<nav className="editorial-nav" aria-label="Secções">
						<Link href="/editorial">Artigos</Link>
						<Link href="/editorial/contactos">
							Mensagens
							{newMessages > 0 ? ` (${newMessages} ${newMessages === 1 ? "nova" : "novas"})` : ""}
						</Link>
					</nav>
					<form method="post" action="/sign-out">
						<button type="submit" className="editorial-button editorial-button-header">
							Terminar sessão
						</button>
					</form>
				</div>
			</header>
			{children}
		</>
	);
}
