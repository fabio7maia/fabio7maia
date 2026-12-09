import { and, eq, gte, sql } from "drizzle-orm";
import { getDb } from "../db/client.ts";
import { contactMessages } from "./schema.ts";

export type NewContactMessage = typeof contactMessages.$inferInsert;
export type NotificationOutcome = {
	state: "sent" | "failed";
	error: string | null;
	at: string;
};

/** Storage the contact flow needs; tests replace it with an in-memory fake. */
export type ContactRepository = {
	/** Messages created at or after `since`, optionally only those from one `ipHash`. */
	countSince(since: string, ipHash?: string): Promise<number>;
	insert(message: NewContactMessage): Promise<void>;
	recordNotification(id: string, outcome: NotificationOutcome): Promise<void>;
};

/** `database` is resolved per call, so requests rejected before storage never need the D1 binding. */
export function createContactRepository(
	database: () => ReturnType<typeof getDb>,
): ContactRepository {
	return {
		async countSince(since, ipHash) {
			const row = await database()
				.select({ total: sql<number>`count(*)` })
				.from(contactMessages)
				.where(
					and(
						gte(contactMessages.createdAt, since),
						ipHash === undefined ? undefined : eq(contactMessages.ipHash, ipHash),
					),
				)
				.get();
			return row?.total ?? 0;
		},
		async insert(message) {
			await database().insert(contactMessages).values(message);
		},
		async recordNotification(id, outcome) {
			await database()
				.update(contactMessages)
				.set({
					notificationState: outcome.state,
					notificationError: outcome.error,
					notifiedAt: outcome.state === "sent" ? outcome.at : null,
					updatedAt: outcome.at,
				})
				.where(eq(contactMessages.id, id));
		},
	};
}

export function getContactRepository(): ContactRepository {
	return createContactRepository(getDb);
}
