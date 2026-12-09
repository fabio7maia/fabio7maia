import type {
	editorialActionSchema,
	newPostSchema,
	reviewCommentSchema,
	revisedPostSchema,
} from "@fabio7maia/domain";
import { and, desc, eq, sql } from "drizzle-orm";
import type { z } from "zod";
import { getDb } from "../db/client.ts";
import { posts, postVersions, publications, reviewComments } from "./schema.ts";

export class EditorialConflict extends Error {}

type AgentIdentity = { subject: string; clientId: string };
type Submission = z.infer<typeof newPostSchema> | z.infer<typeof revisedPostSchema>;
const currentVersion = sql`not exists (
	select 1 from post_versions as newer
	where newer.post_id = post_versions.post_id and newer.number > post_versions.number
)`;
const editorialFields = {
	id: posts.id,
	slug: posts.slug,
	title: postVersions.title,
	summary: postVersions.summary,
	currentVersionId: postVersions.id,
	publishedVersionId: publications.versionId,
	publishedAt: publications.publishedAt,
	reviewState: postVersions.reviewState,
	createdAt: postVersions.createdAt,
};
const publicFields = {
	slug: posts.slug,
	title: postVersions.title,
	summary: postVersions.summary,
	publishedAt: publications.publishedAt,
};

export async function getEditorialPosts() {
	return getDb()
		.select(editorialFields)
		.from(postVersions)
		.innerJoin(posts, eq(posts.id, postVersions.postId))
		.leftJoin(publications, eq(publications.postId, posts.id))
		.where(currentVersion)
		.orderBy(desc(postVersions.createdAt));
}

export async function getEditorialPost(id: string) {
	const db = getDb();
	const rows = await db
		.select({
			...editorialFields,
			version: {
				id: postVersions.id,
				number: postVersions.number,
				title: postVersions.title,
				summary: postVersions.summary,
				markdown: postVersions.markdown,
				reviewState: postVersions.reviewState,
				agentClientId: postVersions.agentClientId,
				createdAt: postVersions.createdAt,
			},
			comment: {
				id: reviewComments.id,
				body: reviewComments.body,
				createdAt: reviewComments.createdAt,
			},
		})
		.from(postVersions)
		.innerJoin(posts, eq(posts.id, postVersions.postId))
		.leftJoin(publications, eq(publications.postId, posts.id))
		.leftJoin(reviewComments, eq(reviewComments.versionId, postVersions.id))
		.where(eq(posts.id, id))
		.orderBy(desc(postVersions.number), reviewComments.createdAt);
	const first = rows[0];
	if (!first) return null;

	type Comment = NonNullable<(typeof rows)[number]["comment"]>;
	const versions = new Map<string, typeof first.version & { comments: Comment[] }>();
	for (const row of rows) {
		const version = versions.get(row.version.id) ?? { ...row.version, comments: [] };
		if (row.comment) version.comments.push(row.comment);
		versions.set(version.id, version);
	}
	const { comment: _comment, version: _version, ...summary } = first;
	return { ...summary, versions: Array.from(versions.values()) };
}

async function hashSubmission(input: Submission) {
	const target = "slug" in input ? [input.slug] : [input.postId, input.baseVersionId];
	const bytes = new TextEncoder().encode(
		JSON.stringify([...target, input.title, input.summary, input.markdown]),
	);
	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
	return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function findSubmission(agent: AgentIdentity, key: string, hash: string) {
	const submission = await getDb()
		.select({
			postId: posts.id,
			slug: posts.slug,
			versionId: postVersions.id,
			versionNumber: postVersions.number,
			hash: postVersions.submissionHash,
		})
		.from(postVersions)
		.innerJoin(posts, eq(posts.id, postVersions.postId))
		.where(
			and(
				eq(postVersions.agentSubject, agent.subject),
				eq(postVersions.agentClientId, agent.clientId),
				eq(postVersions.submissionKey, key),
			),
		)
		.get();
	if (!submission) return null;
	if (submission.hash !== hash)
		throw new EditorialConflict("Esta chave de submissão já foi usada com outros dados.");
	const { hash: _hash, ...receipt } = submission;
	return receipt;
}

export async function submitPost(agent: AgentIdentity, input: z.infer<typeof newPostSchema>) {
	const hash = await hashSubmission(input);
	const previous = await findSubmission(agent, input.submissionKey, hash);
	if (previous) return previous;

	const db = getDb();
	const postId = crypto.randomUUID();
	const versionId = crypto.randomUUID();
	const createdAt = new Date().toISOString();
	try {
		await db.batch([
			db.insert(posts).values({ id: postId, slug: input.slug, createdAt }),
			db.insert(postVersions).values({
				id: versionId,
				postId,
				number: 1,
				title: input.title,
				summary: input.summary,
				markdown: input.markdown,
				agentSubject: agent.subject,
				agentClientId: agent.clientId,
				submissionKey: input.submissionKey,
				submissionHash: hash,
				createdAt,
			}),
		]);
	} catch (error) {
		const retry = await findSubmission(agent, input.submissionKey, hash);
		if (retry) return retry;
		const occupied = await db
			.select({ id: posts.id })
			.from(posts)
			.where(eq(posts.slug, input.slug))
			.get();
		if (occupied) throw new EditorialConflict("Já existe um artigo com este endereço.");
		throw error;
	}
	return { postId, slug: input.slug, versionId, versionNumber: 1 };
}

export async function listRevisionRequests() {
	return getDb()
		.select({
			postId: posts.id,
			slug: posts.slug,
			title: postVersions.title,
			baseVersionId: postVersions.id,
			versionNumber: postVersions.number,
		})
		.from(postVersions)
		.innerJoin(posts, eq(posts.id, postVersions.postId))
		.where(and(eq(postVersions.reviewState, "changes_requested"), currentVersion))
		.orderBy(postVersions.createdAt);
}

export async function getPostForRevision(postId: string) {
	const post = await getEditorialPost(postId);
	const version = post?.versions[0];
	if (!post || !version) throw new EditorialConflict("Artigo não encontrado.");
	return {
		postId,
		slug: post.slug,
		baseVersionId: version.id,
		versionNumber: version.number,
		title: version.title,
		summary: version.summary,
		markdown: version.markdown,
		reviewState: version.reviewState,
		canSubmitRevision:
			version.reviewState === "changes_requested" || post.publishedVersionId === version.id,
		comments: version.reviewState === "changes_requested" ? version.comments : [],
	};
}

export async function submitRevision(
	agent: AgentIdentity,
	input: z.infer<typeof revisedPostSchema>,
) {
	const hash = await hashSubmission(input);
	const previous = await findSubmission(agent, input.submissionKey, hash);
	if (previous) return previous;

	const db = getDb();
	const versionId = crypto.randomUUID();
	const createdAt = new Date().toISOString();
	const revision = await db.get<{
		postId: string;
		slug: string;
		versionId: string;
		versionNumber: number;
	}>(sql`
		insert into post_versions (id, post_id, number, title, summary, markdown, agent_subject,
			agent_client_id, submission_key, submission_hash, created_at)
		select ${versionId}, post_versions.post_id, post_versions.number + 1, ${input.title},
			${input.summary}, ${input.markdown}, ${agent.subject}, ${agent.clientId}, ${input.submissionKey}, ${hash}, ${createdAt}
		from post_versions
		where id = ${input.baseVersionId} and post_id = ${input.postId} and ${currentVersion}
			and (review_state = 'changes_requested' or exists (
				select 1 from publications where publications.version_id = post_versions.id
			))
		on conflict (agent_subject, agent_client_id, submission_key) do nothing
		returning post_id as postId, (select slug from posts where id = post_versions.post_id) as slug,
			id as versionId, number as versionNumber
	`);
	if (revision) return revision;
	const retry = await findSubmission(agent, input.submissionKey, hash);
	if (retry) return retry;
	throw new EditorialConflict(
		"A versão de base deixou de estar disponível para revisão. Consulta o artigo novamente.",
	);
}

export async function addReviewComment(input: z.infer<typeof reviewCommentSchema>) {
	const result = await getDb().run(sql`
		insert into review_comments (id, version_id, body, created_at)
		select ${crypto.randomUUID()}, id, ${input.body}, ${new Date().toISOString()} from post_versions
		where id = ${input.versionId} and post_id = ${input.postId} and review_state = 'pending' and ${currentVersion}
	`);
	if (!result.meta.changes)
		throw new EditorialConflict("Esta versão já não está aberta a comentários.");
}

export async function updateEditorialPost({
	postId,
	versionId,
	action,
}: z.infer<typeof editorialActionSchema>) {
	const db = getDb();
	if (action === "publish") {
		const result = await db.run(sql`
			insert into publications (post_id, version_id, published_at)
			select post_id, id, ${new Date().toISOString()} from post_versions
			where post_id = ${postId} and id = ${versionId} and review_state = 'approved' and ${currentVersion}
			on conflict(post_id) do update set version_id = excluded.version_id, published_at = excluded.published_at
			where publications.version_id != excluded.version_id
		`);
		if (!result.meta.changes)
			throw new EditorialConflict("Só podes publicar a versão atual após aprovação.");
		return;
	}
	if (action === "unpublish") {
		const result = await db
			.delete(publications)
			.where(and(eq(publications.postId, postId), eq(publications.versionId, versionId)))
			.run();
		if (!result.meta.changes)
			throw new EditorialConflict("A versão pública mudou. Atualiza o artigo e tenta novamente.");
		return;
	}
	const requested = action === "request_changes";
	const hasComments = sql`exists (select 1 from review_comments where version_id = post_versions.id)`;
	const result = await db
		.update(postVersions)
		.set({ reviewState: requested ? "changes_requested" : "approved" })
		.where(
			and(
				eq(postVersions.postId, postId),
				eq(postVersions.id, versionId),
				eq(postVersions.reviewState, "pending"),
				currentVersion,
				requested ? hasComments : undefined,
			),
		)
		.run();
	if (!result.meta.changes)
		throw new EditorialConflict(
			requested
				? "O pedido de alterações exige um comentário na versão atual em revisão."
				: "A versão atual tem de estar em revisão para ser aprovada.",
		);
}

export async function listPublishedPosts() {
	return getDb()
		.select(publicFields)
		.from(publications)
		.innerJoin(posts, eq(posts.id, publications.postId))
		.innerJoin(postVersions, eq(postVersions.id, publications.versionId))
		.orderBy(desc(publications.publishedAt), posts.slug);
}

export async function getPublishedPost(slug: string) {
	return getDb()
		.select({ ...publicFields, markdown: postVersions.markdown })
		.from(publications)
		.innerJoin(posts, eq(posts.id, publications.postId))
		.innerJoin(postVersions, eq(postVersions.id, publications.versionId))
		.where(eq(posts.slug, slug))
		.get();
}
