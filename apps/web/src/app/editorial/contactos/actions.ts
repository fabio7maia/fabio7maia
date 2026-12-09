"use server";

import { contactInboxActionSchema } from "@fabio7maia/domain";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { requireEditor } from "../../../auth/editor.ts";
import { applyInboxAction, getInboxRepository } from "../../../contact/inbox.ts";
import { loadEnv } from "../../../env/load.ts";
import type { EditorialFeedback } from "../actions.ts";

const messages = {
	mark_read: "Mensagem marcada como lida.",
	mark_new: "Mensagem marcada como nova.",
	archive: "Mensagem arquivada.",
	delete: "Mensagem eliminada.",
	retry_notification: "Notificação reenviada.",
} as const;

export async function changeContactState(
	_previous: EditorialFeedback | null,
	form: FormData,
): Promise<EditorialFeedback> {
	await requireEditor();
	const parsed = contactInboxActionSchema.safeParse({
		id: form.get("id"),
		action: form.get("action"),
	});
	if (!parsed.success) {
		return { kind: "error", message: "A ação é inválida. Atualize a página e tente novamente." };
	}

	const env = loadEnv();
	const result = await applyInboxAction(parsed.data, {
		repository: getInboxRepository(),
		config: { telegramBotToken: env.TELEGRAM_BOT_TOKEN, telegramChatId: env.TELEGRAM_CHAT_ID },
		fetch: (input, init) => fetch(input, init),
	});

	if (result.outcome === "not_found") notFound();
	if (result.outcome === "conflict") return { kind: "error", message: result.reason };

	revalidatePath("/editorial/contactos");
	revalidatePath(`/editorial/contactos/${parsed.data.id}`);
	if (result.deleted) redirect("/editorial/contactos");
	if (parsed.data.action === "retry_notification") {
		// The outcome is recorded on the row, so tell the editor what actually happened.
		const message = await getInboxRepository().get(parsed.data.id);
		if (message?.notificationState === "failed") {
			return {
				kind: "error",
				message: `O Telegram recusou o envio: ${message.notificationError ?? "erro desconhecido"}`,
			};
		}
	}
	return { kind: "success", message: messages[parsed.data.action] };
}
