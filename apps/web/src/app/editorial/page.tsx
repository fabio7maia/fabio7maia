import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireEditor } from "../../auth/editor.ts";
import { getEditorialPosts } from "../../editorial/repository.ts";
import { formatEditorialDate, reviewLabels } from "./presentation.ts";

export const metadata: Metadata = { title: "Artigos" };

export default async function EditorialPage(): Promise<ReactNode> {
	await requireEditor();
	const posts = await getEditorialPosts();
	const awaitingReview = posts.filter((post) => post.reviewState === "pending").length;
	const published = posts.filter((post) => post.publishedVersionId !== null).length;

	return (
		<main className="editorial-main" id="conteudo">
			<div className="editorial-intro">
				<div>
					<h1>Artigos</h1>
					<p>Acompanhe as versões, reveja os artigos e gere as publicações do blog.</p>
				</div>
				<dl className="editorial-totals">
					<div>
						<dt>Em revisão</dt>
						<dd>{awaitingReview}</dd>
					</div>
					<div>
						<dt>Publicados</dt>
						<dd>{published}</dd>
					</div>
				</dl>
			</div>

			<section className="editorial-panel" aria-labelledby="artigos">
				<div className="editorial-panel-heading">
					<h2 id="artigos">Todos os artigos</h2>
					<span>{posts.length}</span>
				</div>
				{posts.length === 0 ? (
					<p className="editorial-empty">
						Ainda não há artigos. As submissões dos agentes aparecem aqui para revisão.
					</p>
				) : (
					<ul className="editorial-list">
						{posts.map((post) => (
							<li className="editorial-list-row" key={post.id}>
								<div>
									<h3>
										<Link href={`/editorial/${encodeURIComponent(post.id)}`}>{post.title}</Link>
									</h3>
									<p>{post.summary}</p>
									<time dateTime={post.createdAt}>{formatEditorialDate(post.createdAt)}</time>
								</div>
								<div className="editorial-statuses">
									<span className="editorial-badge" data-state={post.reviewState}>
										{reviewLabels[post.reviewState]}
									</span>
									{post.publishedVersionId && (
										<span className="editorial-badge" data-state="published">
											Publicado
										</span>
									)}
								</div>
							</li>
						))}
					</ul>
				)}
			</section>
		</main>
	);
}
