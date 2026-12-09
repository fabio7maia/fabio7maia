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
