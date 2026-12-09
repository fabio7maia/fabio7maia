"use server";

import { editorialActionSchema, reviewCommentSchema } from "@fabio7maia/domain";
import { revalidatePath } from "next/cache";
import { requireEditor } from "../../auth/editor.ts";
import {
	addReviewComment,
	EditorialConflict,
	updateEditorialPost,
} from "../../editorial/repository.ts";

export type EditorialFeedback = { readonly kind: "success" | "error"; readonly message: string };

export async function saveReviewComment(
	_previous: EditorialFeedback | null,
	form: FormData,
): Promise<EditorialFeedback> {
	await requireEditor();
	const result = reviewCommentSchema.safeParse({
		postId: form.get("postId"),
		versionId: form.get("versionId"),
		body: form.get("body"),
	});
	if (!result.success) {
		return { kind: "error", message: "Escreva um comentário válido e tente novamente." };
	}

	try {
		await addReviewComment(result.data);
	} catch (error) {
		if (!(error instanceof EditorialConflict)) throw error;
		return {
			kind: "error",
			message:
				"Esta versão já não aceita comentários. Atualize a página para ver o estado do artigo.",
		};
	}

	revalidatePath(`/editorial/${result.data.postId}`);
	return { kind: "success", message: "Comentário guardado." };
}

export async function changeEditorialState(
	_previous: EditorialFeedback | null,
	form: FormData,
): Promise<EditorialFeedback> {
	await requireEditor();
	const action = form.get("action");
	const result = editorialActionSchema.safeParse({
		postId: form.get("postId"),
		versionId: form.get(action === "unpublish" ? "publishedVersionId" : "versionId"),
		action,
	});
	if (!result.success) {
		return { kind: "error", message: "A ação é inválida. Atualize a página e tente novamente." };
	}

	try {
		await updateEditorialPost(result.data);
	} catch (error) {
		if (!(error instanceof EditorialConflict)) throw error;
		return {
			kind: "error",
			message: "A ação já não está disponível. Atualize a página para ver o estado do artigo.",
		};
	}

	revalidatePath("/editorial");
	revalidatePath(`/editorial/${result.data.postId}`);
	const messages = {
		request_changes: "Pedido de alterações enviado para a fila de revisão.",
		approve: "Versão aprovada.",
		publish: "Versão publicada.",
		unpublish: "Artigo despublicado.",
	};
	return { kind: "success", message: messages[result.data.action] };
}
