import type { contactMessageSchema } from "@fabio7maia/domain";
import type { z } from "zod";
import { telegramMaxText } from "./telegram.ts";

type Message = z.infer<typeof contactMessageSchema>;

const kindLabels = { contacto: "Contacto", sugestao: "Sugestão de artigo" } as const;

/** Plain text (no parse mode), so user content cannot inject formatting. Fits Telegram's limit. */
export function formatNotification(message: Message): string {
	const text = [
		`Nova mensagem: ${kindLabels[message.kind]}`,
		`De: ${message.name} <${message.email}>`,
		"",
		message.message,
	].join("\n");
	return text.length <= telegramMaxText ? text : `${text.slice(0, telegramMaxText - 1)}…`;
}
