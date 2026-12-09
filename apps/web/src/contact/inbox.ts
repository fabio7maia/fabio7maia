import type { contactInboxActionSchema } from "@fabio7maia/domain";
import { and, count, desc, eq } from "drizzle-orm";
import type { z } from "zod";
import { getDb } from "../db/client.ts";
import { formatNotification } from "./format.ts";
import { type ContactRepository, getContactRepository } from "./repository.ts";
import { contactMessages } from "./schema.ts";
import { notifyTelegram } from "./submit.ts";

export type InboxMessage = typeof contactMessages.$inferSelect;
export type InboxFilter = {
	state?: InboxMessage["state"] | undefined;
	kind?: InboxMessage["kind"] | undefined;
};
export type InboxAction = z.infer<typeof contactInboxActionSchema>["action"];

/** A notification still `pending` after this long is shown (and retried) as failed. */
export const stalePendingMs = 5 * 60 * 1000;

/** Storage the inbox needs; tests replace it with an in-memory fake. */
export type InboxRepository = ContactRepository & {
	list(filter: InboxFilter): Promise<InboxMessage[]>;
	get(id: string): Promise<InboxMessage | undefined>;
	countNew(): Promise<number>;
	/** Returns false when no row matched. */
	setState(id: string, state: InboxMessage["state"], at: string): Promise<boolean>;
	/** Returns false when no row matched. */
	remove(id: string): Promise<boolean>;
};

export function createInboxRepository(
	database: () => ReturnType<typeof getDb>,
	base: ContactRepository,
): InboxRepository {
	return {
		...base,
		list(filter) {
			const conditions = [
				filter.state === undefined ? undefined : eq(contactMessages.state, filter.state),
				filter.kind === undefined ? undefined : eq(contactMessages.kind, filter.kind),
			];
			return database()
				.select()
				.from(contactMessages)
				.where(and(...conditions))
				.orderBy(desc(contactMessages.createdAt))
				.all();
		},
		get(id) {
			return database().select().from(contactMessages).where(eq(contactMessages.id, id)).get();
		},
		async countNew() {
			const row = await database()
				.select({ total: count() })
				.from(contactMessages)
				.where(eq(contactMessages.state, "nova"))
				.get();
			return row?.total ?? 0;
		},
		async setState(id, state, at) {
			const rows = await database()
				.update(contactMessages)
				.set({ state, updatedAt: at })
				.where(eq(contactMessages.id, id))
				.returning({ id: contactMessages.id });
			return rows.length > 0;
		},
		async remove(id) {
			const rows = await database()
				.delete(contactMessages)
				.where(eq(contactMessages.id, id))
				.returning({ id: contactMessages.id });
			return rows.length > 0;
		},
	};
}

export type NotificationView = "sent" | "failed" | "pending" | "disabled";

export function effectiveNotificationState(
	message: Pick<InboxMessage, "notificationState" | "createdAt">,
	now: Date,
): NotificationView {
	if (
		message.notificationState === "pending" &&
		now.getTime() - new Date(message.createdAt).getTime() > stalePendingMs
	) {
		return "failed";
	}
	return message.notificationState;
}

export type InboxResult =
	| { readonly outcome: "done"; readonly deleted: boolean }
	| { readonly outcome: "not_found" }
	| { readonly outcome: "conflict"; readonly reason: string };

export type InboxDeps = {
	repository: InboxRepository;
	config: { telegramBotToken?: string | undefined; telegramChatId?: string | undefined };
	fetch: typeof fetch;
	now?: () => Date;
};

const nextState = { mark_read: "lida", mark_new: "nova", archive: "arquivada" } as const;

/** Applies one editor action. Unknown ids are `not_found`; an impossible retry is `conflict`. */
export async function applyInboxAction(
	input: { id: string; action: InboxAction },
	deps: InboxDeps,
): Promise<InboxResult> {
	const { repository } = deps;
	const now = (deps.now ?? (() => new Date()))();
	const message = await repository.get(input.id);
	if (message === undefined) return { outcome: "not_found" };

	if (input.action === "delete") {
		const removed = await repository.remove(input.id);
		return removed ? { outcome: "done", deleted: true } : { outcome: "not_found" };
	}

	if (input.action === "retry_notification") {
		const { telegramBotToken, telegramChatId } = deps.config;
		if (telegramBotToken === undefined || telegramChatId === undefined) {
			return { outcome: "conflict", reason: "O Telegram não está configurado." };
		}
		if (effectiveNotificationState(message, now) === "sent") {
			return { outcome: "conflict", reason: "A notificação já foi enviada." };
		}
		await notifyTelegram({
			id: message.id,
			botToken: telegramBotToken,
			chatId: telegramChatId,
			text: formatNotification(message),
			deps: {
				config: {},
				repository,
				fetch: deps.fetch,
				waitUntil: () => undefined,
				now: () => now,
			},
		});
		return { outcome: "done", deleted: false };
	}

	const updated = await repository.setState(input.id, nextState[input.action], now.toISOString());
	return updated ? { outcome: "done", deleted: false } : { outcome: "not_found" };
}

export function getInboxRepository(): InboxRepository {
	return createInboxRepository(getDb, getContactRepository());
}
