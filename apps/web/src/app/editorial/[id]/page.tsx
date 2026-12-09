import { postIdSchema } from "@fabio7maia/domain";
import { renderMarkdown } from "@fabio7maia/domain/markdown";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { requireEditor } from "../../../auth/editor.ts";
import { getEditorialPost } from "../../../editorial/repository.ts";
import { formatEditorialDate, reviewLabels } from "../presentation.ts";
import { CommentForm, ReviewActions } from "../review-forms.tsx";

export const metadata: Metadata = { title: "Revisão de artigo" };

type Props = {
	readonly params: Promise<{ readonly id: string }>;
	readonly searchParams: Promise<{ readonly version?: string | string[] }>;
};

export default async function EditorialPostPage({
	params,
	searchParams,
}: Props): Promise<ReactNode> {
	await requireEditor();
	const { id } = await params;
	const { version: requestedVersion } = await searchParams;
	if (!postIdSchema.safeParse(id).success) notFound();
	const post = await getEditorialPost(id);
	if (!post) notFound();

	const version = post.versions.find(
		(item) => item.id === (requestedVersion ?? post.currentVersionId),
	);
	if (!version) notFound();

	const isCurrent = version.id === post.currentVersionId;
	const isPublished = version.id === post.publishedVersionId;
	const canComment = isCurrent && version.reviewState === "pending";
	const postPath = `/editorial/${encodeURIComponent(post.id)}`;

	return (
		<main className="editorial-main" id="conteudo">
			<Link className="editorial-back" href="/editorial">
				← Todos os artigos
			</Link>
			<div className="editorial-intro editorial-detail-heading">
				<div>
					<div className="editorial-statuses">
						<span className="editorial-badge" data-state={version.reviewState}>
							{reviewLabels[version.reviewState]}
						</span>
						{isPublished && (
							<span className="editorial-badge" data-state="published">
								Publicada
							</span>
						)}
					</div>
					<h1>{version.title}</h1>
					<p>{version.summary}</p>
				</div>
			</div>

			<div className="editorial-detail">
				<div className="editorial-content">
					<section className="editorial-panel" aria-labelledby="pre-visualizacao">
						<div className="editorial-panel-heading">
							<h2 id="pre-visualizacao">Pré-visualização</h2>
							<span>Versão {version.number}</span>
						</div>
						{/* renderMarkdown sanitizes the HTML before rendering. */}
						<div
							className="editorial-markdown"
							dangerouslySetInnerHTML={{ __html: renderMarkdown(version.markdown) }}
						/>
					</section>
					<section className="editorial-panel" aria-labelledby="comentarios">
						<div className="editorial-panel-heading">
							<h2 id="comentarios">Comentários</h2>
							<span>{version.comments.length}</span>
						</div>
						<div className="editorial-panel-body">
							{version.comments.length === 0 ? (
								<p className="editorial-hint">Esta versão ainda não tem comentários.</p>
							) : (
								<ol className="editorial-comments">
									{version.comments.map((comment) => (
										<li key={comment.id}>
											<time dateTime={comment.createdAt}>
												{formatEditorialDate(comment.createdAt)}
											</time>
											<p>{comment.body}</p>
										</li>
									))}
								</ol>
							)}
							{canComment && (
								<CommentForm key={version.id} postId={post.id} versionId={version.id} />
							)}
						</div>
					</section>
				</div>
				<aside className="editorial-sidebar">
					<section className="editorial-panel" aria-labelledby="decisao">
						<div className="editorial-panel-heading">
							<h2 id="decisao">Decisão editorial</h2>
						</div>
						<div className="editorial-panel-body">
							{post.publishedAt && (
								<p className="editorial-hint">
									Artigo publicado a{" "}
									<time dateTime={post.publishedAt}>{formatEditorialDate(post.publishedAt)}</time>.
								</p>
							)}
							{!isCurrent && (
								<p className="editorial-hint">Está a consultar uma versão anterior.</p>
							)}
							{canComment && version.comments.length === 0 && (
								<p className="editorial-hint">
									Guarde pelo menos um comentário para pedir alterações.
								</p>
							)}
							{isCurrent && version.reviewState === "changes_requested" && (
								<p className="editorial-hint">Pedido na fila de revisão dos agentes.</p>
							)}
							<ReviewActions
								key={version.id}
								postId={post.id}
								versionId={version.id}
								canRequestChanges={canComment && version.comments.length > 0}
								canApprove={canComment}
								canPublish={isCurrent && version.reviewState === "approved" && !isPublished}
								publishedVersionId={isCurrent || isPublished ? post.publishedVersionId : null}
							/>
						</div>
					</section>
					<nav className="editorial-panel" aria-labelledby="historico">
						<div className="editorial-panel-heading">
							<h2 id="historico">Histórico de versões</h2>
						</div>
						<ul className="editorial-history">
							{post.versions.map((item) => (
								<li key={item.id}>
									<Link
										aria-current={item.id === version.id ? "page" : undefined}
										href={
											item.id === post.currentVersionId
												? postPath
												: `${postPath}?version=${encodeURIComponent(item.id)}`
										}
									>
										<strong>Versão {item.number}</strong>
										<time dateTime={item.createdAt}>{formatEditorialDate(item.createdAt)}</time>
										<span>
											{item.id === post.publishedVersionId
												? "Publicada"
												: reviewLabels[item.reviewState]}
										</span>
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</aside>
			</div>
		</main>
	);
}
