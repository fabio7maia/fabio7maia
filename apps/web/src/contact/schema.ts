import { contactKinds, contactStates } from "@fabio7maia/domain";
import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const notificationStates = ["pending", "sent", "failed", "disabled"] as const;

export const contactMessages = sqliteTable(
	"contact_messages",
	{
		id: text().primaryKey(),
		kind: text({ enum: contactKinds }).notNull(),
		name: text().notNull(),
		email: text().notNull(),
		message: text().notNull(),
		state: text({ enum: contactStates }).notNull().default("nova"),
		ipHash: text("ip_hash"),
		notificationState: text("notification_state", { enum: notificationStates })
			.notNull()
			.default("pending"),
		notificationError: text("notification_error"),
		notifiedAt: text("notified_at"),
		createdAt: text("created_at").notNull(),
		updatedAt: text("updated_at").notNull(),
	},
	(table) => [
		index("contact_messages_state_created").on(table.state, table.createdAt),
		index("contact_messages_ip_created").on(table.ipHash, table.createdAt),
		check("contact_messages_kind", sql`${table.kind} in ('contacto', 'sugestao')`),
		check("contact_messages_state", sql`${table.state} in ('nova', 'lida', 'arquivada')`),
		check(
			"contact_messages_notification_state",
			sql`${table.notificationState} in ('pending', 'sent', 'failed', 'disabled')`,
		),
	],
);
