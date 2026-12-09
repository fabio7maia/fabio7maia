import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
	readonly children: ReactNode;
};

export default function EditorialLayout({ children }: Props): ReactNode {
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
