import type { InboxMessage, NotificationView } from "../../../contact/inbox.ts";

export const stateLabels: Record<InboxMessage["state"], string> = {
	nova: "Nova",
	lida: "Lida",
	arquivada: "Arquivada",
};

export const kindLabels: Record<InboxMessage["kind"], string> = {
	contacto: "Contacto",
	sugestao: "Sugestão de artigo",
};

export const notificationLabels: Record<NotificationView, string> = {
	sent: "Telegram enviado",
	failed: "Telegram falhou",
	pending: "Telegram a enviar",
	disabled: "Telegram desativado",
};
