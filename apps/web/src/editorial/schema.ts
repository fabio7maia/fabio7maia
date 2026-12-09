import { sql } from "drizzle-orm";
import {
	check,
	foreignKey,
	index,
	integer,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const reviewStates = ["pending", "changes_requested", "approved"] as const;

export const posts = sqliteTable("posts", {
	id: text().primaryKey(),
	slug: text().notNull().unique(),
	createdAt: text("created_at").notNull(),
});

export const postVersions = sqliteTable(
	"post_versions",
	{
		id: text().primaryKey(),
		postId: text("post_id")
			.notNull()
			.references(() => posts.id),
		number: integer().notNull(),
		title: text().notNull(),
		summary: text().notNull(),
		markdown: text().notNull(),
		reviewState: text("review_state", { enum: reviewStates }).notNull().default("pending"),
		agentSubject: text("agent_subject").notNull(),
		agentClientId: text("agent_client_id").notNull(),
		submissionKey: text("submission_key").notNull(),
		submissionHash: text("submission_hash").notNull(),
		createdAt: text("created_at").notNull(),
	},
	(table) => [
		uniqueIndex("post_versions_post_number").on(table.postId, table.number),
		uniqueIndex("post_versions_post_version").on(table.postId, table.id),
		uniqueIndex("post_versions_submission").on(
			table.agentSubject,
			table.agentClientId,
			table.submissionKey,
		),
		check(
			"post_versions_review_state",
			sql`${table.reviewState} in ('pending', 'changes_requested', 'approved')`,
		),
	],
);

export const reviewComments = sqliteTable(
	"review_comments",
	{
		id: text().primaryKey(),
		versionId: text("version_id")
			.notNull()
			.references(() => postVersions.id),
		body: text().notNull(),
		createdAt: text("created_at").notNull(),
	},
	(table) => [index("review_comments_version").on(table.versionId)],
);

export const publications = sqliteTable(
	"publications",
	{
		postId: text("post_id")
			.primaryKey()
			.references(() => posts.id),
		versionId: text("version_id").notNull(),
		publishedAt: text("published_at").notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.postId, table.versionId],
			foreignColumns: [postVersions.postId, postVersions.id],
		}),
	],
);
