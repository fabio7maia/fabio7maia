import { z } from "zod";

export const postSlugSchema = z
	.string()
	.min(1)
	.max(100)
	.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const postIdSchema = z.uuid();
const submissionKey = z.string().trim().min(8).max(128);
const title = z.string().trim().min(1).max(160);
const summary = z.string().trim().min(1).max(500);
const markdown = z.string().trim().min(1).max(80_000);
const postCopy = { title, summary, markdown };

export const newPostSchema = z.strictObject({ ...postCopy, slug: postSlugSchema, submissionKey });
export const revisedPostSchema = z.strictObject({
	...postCopy,
	postId: postIdSchema,
	baseVersionId: postIdSchema,
	submissionKey,
});
export const reviewCommentSchema = z.strictObject({
	postId: postIdSchema,
	versionId: postIdSchema,
	body: z.string().trim().min(1).max(4_000),
});
export const editorialActionSchema = z.strictObject({
	postId: postIdSchema,
	versionId: postIdSchema,
	action: z.enum(["request_changes", "approve", "publish", "unpublish"]),
});

const publishedSummary = z.object({
	slug: postSlugSchema,
	title,
	summary,
	publishedAt: z.iso.datetime(),
});
export const publishedPostsSchema = z.object({ posts: z.array(publishedSummary) });
export const publishedPostSchema = z.object({ post: publishedSummary.extend({ markdown }) });

export const contactKinds = ["contacto", "sugestao"] as const;
export const contactStates = ["nova", "lida", "arquivada"] as const;

export const contactMessageSchema = z.strictObject({
	name: z.string().trim().min(1).max(120),
	email: z.string().trim().max(254).pipe(z.email()),
	kind: z.enum(contactKinds),
	message: z.string().trim().min(10).max(5_000),
});
export const contactSubmissionSchema = contactMessageSchema.extend({
	turnstileToken: z.string().min(1).max(2_048).optional(),
	clientIp: z.union([z.ipv4(), z.ipv6()]),
});
export const contactInboxActionSchema = z.strictObject({
	id: z.uuid(),
	action: z.enum(["mark_read", "mark_new", "archive", "delete", "retry_notification"]),
});
