"use client";

import { type ReactNode, useActionState } from "react";
import type { EditorialFeedback } from "../actions.ts";
import { changeContactState } from "./actions.ts";

type Props = {
	readonly id: string;
	readonly state: "nova" | "lida" | "arquivada";
	readonly canRetry: boolean;
};

export function InboxActions({ id, state, canRetry }: Props): ReactNode {
	const [feedback, submit, pending] = useActionState<EditorialFeedback | null, FormData>(
		changeContactState,
		null,
	);

	return (
		<form action={submit} className="editorial-form">
			<input name="id" type="hidden" value={id} />
			<div className="editorial-action-buttons">
				{state === "nova" ? (
					<button
						type="submit"
						className="editorial-button"
						disabled={pending}
						name="action"
						value="mark_read"
					>
						Marcar como lida
					</button>
				) : (
					<button
						type="submit"
						className="editorial-button editorial-button-secondary"
						disabled={pending}
						name="action"
						value="mark_new"
					>
						Marcar como nova
					</button>
				)}
				{state !== "arquivada" && (
					<button
						type="submit"
						className="editorial-button editorial-button-secondary"
						disabled={pending}
						name="action"
						value="archive"
					>
						Arquivar
					</button>
				)}
				{canRetry && (
					<button
						type="submit"
						className="editorial-button editorial-button-secondary"
						disabled={pending}
						name="action"
						value="retry_notification"
					>
						Reenviar notificação
					</button>
				)}
				<button
					type="submit"
					className="editorial-button editorial-button-secondary"
					disabled={pending}
					name="action"
					value="delete"
					onClick={(event) => {
						if (!window.confirm("Eliminar esta mensagem de forma definitiva?")) {
							event.preventDefault();
						}
					}}
				>
					Eliminar
				</button>
			</div>
			<p className="editorial-feedback" role="status" data-kind={feedback?.kind}>
				{pending ? "A guardar…" : feedback?.message}
			</p>
		</form>
	);
}
