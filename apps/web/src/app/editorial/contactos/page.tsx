import { contactKinds, contactStates } from "@fabio7maia/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { z } from "zod";
import { requireEditor } from "../../../auth/editor.ts";
import { effectiveNotificationState, getInboxRepository } from "../../../contact/inbox.ts";
import { formatEditorialDate } from "../presentation.ts";
import { kindLabels, notificationLabels, stateLabels } from "./presentation.ts";

export const metadata: Metadata = { title: "Mensagens" };
export const dynamic = "force-dynamic";

const filterSchema = z.strictObject({
	estado: z.enum(contactStates).optional(),
	tipo: z.enum(contactKinds).optional(),
});

type Props = {
	readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function href(estado?: string, tipo?: string): string {
	const query = new URLSearchParams();
	if (estado) query.set("estado", estado);
	if (tipo) query.set("tipo", tipo);
	const text = query.toString();
	return text ? `/editorial/contactos?${text}` : "/editorial/contactos";
}

export default async function ContactInboxPage({ searchParams }: Props): Promise<ReactNode> {
	await requireEditor();
	const parsed = filterSchema.safeParse(await searchParams);
	if (!parsed.success) notFound();
	const { estado, tipo } = parsed.data;

	const repository = getInboxRepository();
	const [messages, newCount] = await Promise.all([
		repository.list({ state: estado, kind: tipo }),
		repository.countNew(),
	]);
	const now = new Date();

	return (
		<main className="editorial-main" id="conteudo">
			<div className="editorial-intro">
				<div>
					<h1>Mensagens</h1>
					<p>Contactos e sugestões de artigos enviados pelo formulário do site.</p>
				</div>
				<dl className="editorial-totals">
					<div>
						<dt>Novas</dt>
						<dd>{newCount}</dd>
					</div>
				</dl>
			</div>

			<nav className="editorial-filters" aria-label="Filtros">
				<ul>
					<li>
						<Link href={href(undefined, tipo)} aria-current={estado ? undefined : "page"}>
							Todas
						</Link>
					</li>
					{contactStates.map((state) => (
						<li key={state}>
							<Link href={href(state, tipo)} aria-current={estado === state ? "page" : undefined}>
								{stateLabels[state]}
							</Link>
						</li>
					))}
				</ul>
				<ul>
					<li>
						<Link href={href(estado)} aria-current={tipo ? undefined : "page"}>
							Todos os tipos
						</Link>
					</li>
					{contactKinds.map((kind) => (
						<li key={kind}>
							<Link href={href(estado, kind)} aria-current={tipo === kind ? "page" : undefined}>
								{kindLabels[kind]}
							</Link>
						</li>
					))}
				</ul>
			</nav>

			<section className="editorial-panel" aria-labelledby="mensagens">
				<div className="editorial-panel-heading">
					<h2 id="mensagens">Caixa de entrada</h2>
					<span>{messages.length}</span>
				</div>
				{messages.length === 0 ? (
					<p className="editorial-empty">Sem mensagens para este filtro.</p>
				) : (
					<ul className="editorial-list">
						{messages.map((message) => {
							const notification = effectiveNotificationState(message, now);
							return (
								<li className="editorial-list-row" key={message.id}>
									<div>
										<h3>
											<Link href={`/editorial/contactos/${message.id}`}>{message.name}</Link>
										</h3>
										<p>{message.message.slice(0, 160)}</p>
										<time dateTime={message.createdAt}>
											{formatEditorialDate(message.createdAt)}
										</time>
									</div>
									<div className="editorial-statuses">
										<span className="editorial-badge" data-state={message.state}>
											{stateLabels[message.state]}
										</span>
										<span className="editorial-badge">{kindLabels[message.kind]}</span>
										<span className="editorial-badge" data-state={`notification-${notification}`}>
											{notificationLabels[notification]}
										</span>
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</section>
		</main>
	);
}
