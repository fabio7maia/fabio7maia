import { contactInboxActionSchema } from "@fabio7maia/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { requireEditor } from "../../../../auth/editor.ts";
import { effectiveNotificationState, getInboxRepository } from "../../../../contact/inbox.ts";
import { formatEditorialDate } from "../../presentation.ts";
import { InboxActions } from "../inbox-actions.tsx";
import { kindLabels, notificationLabels, stateLabels } from "../presentation.ts";

export const metadata: Metadata = { title: "Mensagem" };
export const dynamic = "force-dynamic";

type Props = { readonly params: Promise<{ readonly id: string }> };

export default async function ContactMessagePage({ params }: Props): Promise<ReactNode> {
	await requireEditor();
	const { id } = await params;
	if (!contactInboxActionSchema.shape.id.safeParse(id).success) notFound();
	const message = await getInboxRepository().get(id);
	if (!message) notFound();

	const notification = effectiveNotificationState(message, new Date());

	return (
		<main className="editorial-main" id="conteudo">
			<Link className="editorial-back" href="/editorial/contactos">
				← Todas as mensagens
			</Link>
			<div className="editorial-intro editorial-detail-heading">
				<div>
					<div className="editorial-statuses">
						<span className="editorial-badge" data-state={message.state}>
							{stateLabels[message.state]}
						</span>
						<span className="editorial-badge">{kindLabels[message.kind]}</span>
						<span className="editorial-badge" data-state={`notification-${notification}`}>
							{notificationLabels[notification]}
						</span>
					</div>
					<h1>{message.name}</h1>
					<p>
						<a href={`mailto:${message.email}`}>{message.email}</a> ·{" "}
						<time dateTime={message.createdAt}>{formatEditorialDate(message.createdAt)}</time>
					</p>
				</div>
			</div>

			<div className="editorial-detail">
				<div className="editorial-content">
					<section className="editorial-panel" aria-labelledby="texto">
						<div className="editorial-panel-heading">
							<h2 id="texto">Mensagem</h2>
						</div>
						{/* Plain text on purpose: visitor content is never rendered as HTML. */}
						<p className="editorial-message-body">{message.message}</p>
					</section>
				</div>
				<aside className="editorial-sidebar">
					<section className="editorial-panel" aria-labelledby="acoes">
						<div className="editorial-panel-heading">
							<h2 id="acoes">Ações</h2>
						</div>
						<div className="editorial-panel-body">
							{notification === "failed" && message.notificationError && (
								<p className="editorial-hint">Último erro: {message.notificationError}</p>
							)}
							<InboxActions
								key={`${message.state}-${message.updatedAt}`}
								id={message.id}
								state={message.state}
								canRetry={notification !== "sent"}
							/>
						</div>
					</section>
				</aside>
			</div>
		</main>
	);
}
