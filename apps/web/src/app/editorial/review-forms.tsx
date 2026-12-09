"use client";

import { type ReactNode, useActionState, useEffect, useState } from "react";
import { changeEditorialState, type EditorialFeedback, saveReviewComment } from "./actions.ts";

type VersionTarget = {
	readonly postId: string;
	readonly versionId: string;
};

function Feedback({ feedback }: { readonly feedback: EditorialFeedback | null }): ReactNode {
	return (
		<p className="editorial-feedback" role="status" data-kind={feedback?.kind}>
			{feedback?.message}
		</p>
	);
}

export function CommentForm({ postId, versionId }: VersionTarget): ReactNode {
	const [feedback, submit, pending] = useActionState(saveReviewComment, null);
	const [comment, setComment] = useState("");

	useEffect(() => {
		if (feedback?.kind === "success") setComment("");
	}, [feedback]);

	return (
		<form action={submit} className="editorial-form">
			<input name="postId" type="hidden" value={postId} />
			<input name="versionId" type="hidden" value={versionId} />
			<label htmlFor="review-comment">Novo comentário</label>
			<textarea
				disabled={pending}
				id="review-comment"
				name="body"
				onChange={(event) => setComment(event.target.value)}
				rows={4}
				required
				value={comment}
			/>
			<button
				type="submit"
				className="editorial-button editorial-button-secondary"
				disabled={pending}
			>
				{pending ? "A guardar…" : "Guardar comentário"}
			</button>
			<Feedback feedback={feedback} />
		</form>
	);
}

type ReviewActionsProps = VersionTarget & {
	readonly canRequestChanges: boolean;
	readonly canApprove: boolean;
	readonly canPublish: boolean;
	readonly publishedVersionId: string | null;
};

export function ReviewActions({
	postId,
	versionId,
	canRequestChanges,
	canApprove,
	canPublish,
	publishedVersionId,
}: ReviewActionsProps): ReactNode {
	const [feedback, submit, pending] = useActionState(changeEditorialState, null);

	return (
		<form action={submit} className="editorial-form">
			<input name="postId" type="hidden" value={postId} />
			<input name="versionId" type="hidden" value={versionId} />
			{publishedVersionId && (
				<input name="publishedVersionId" type="hidden" value={publishedVersionId} />
			)}
			<div className="editorial-action-buttons">
				{canRequestChanges && (
					<button
						type="submit"
						className="editorial-button editorial-button-secondary"
						disabled={pending}
						name="action"
						value="request_changes"
					>
						Pedir alterações
					</button>
				)}
				{canApprove && (
					<button
						type="submit"
						className="editorial-button"
						disabled={pending}
						name="action"
						value="approve"
					>
						Aprovar versão
					</button>
				)}
				{canPublish && (
					<button
						type="submit"
						className="editorial-button"
						disabled={pending}
						name="action"
						value="publish"
					>
						Publicar versão
					</button>
				)}
				{publishedVersionId && (
					<button
						type="submit"
						className="editorial-button editorial-button-secondary"
						disabled={pending}
						name="action"
						value="unpublish"
					>
						Despublicar artigo
					</button>
				)}
			</div>
			<Feedback feedback={pending ? { kind: "success", message: "A guardar…" } : feedback} />
		</form>
	);
}
