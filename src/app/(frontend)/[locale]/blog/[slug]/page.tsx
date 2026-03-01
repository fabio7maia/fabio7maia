import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildMetadata, blogPostJsonLd } from '../../../../../lib/seo'
import { serializeLexicalToHTML } from '../../../../../lib/lexical-to-html'
import { Link } from '../../../../../i18n/navigation'

type Props = {
  params: Promise<{ locale: 'pt' | 'en'; slug: string }>
}

type PopulatedTag = { id: string; name: string; slug: string }
type PopulatedCategory = { id: string; name: string; slug: string }
type PopulatedMedia = { url: string; alt?: string; width?: number; height?: number }

type Post = {
  id: string
  title: string
  slug: string
  content: unknown
  category?: PopulatedCategory | null
  tags?: PopulatedTag[]
  coverImage?: PopulatedMedia | null
  publishedAt?: string
  readingTime?: number
  status: string
}

async function fetchPost(slug: string, locale: 'pt' | 'en'): Promise<Post | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'posts',
      where: { slug: { equals: slug }, status: { equals: 'published' } },
      limit: 1,
      locale,
      depth: 2,
    })
    return (result.docs[0] ?? null) as Post | null
  } catch {
    return null
  }
}

async function fetchRelatedPosts(
  currentId: string,
  categoryId: string | undefined,
  locale: 'pt' | 'en',
): Promise<Post[]> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'posts',
      where: {
        status: { equals: 'published' },
        id: { not_equals: currentId },
        ...(categoryId ? { category: { equals: categoryId } } : {}),
      },
      sort: '-publishedAt',
      limit: 3,
      locale,
      depth: 2,
    })
    return result.docs as unknown as Post[]
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const post = await fetchPost(slug, locale)
  if (!post) return {}
  return buildMetadata({
    title: post.title,
    description: '',
    locale,
    path: `/blog/${slug}`,
    imageUrl: post.coverImage?.url,
    type: 'article',
    publishedAt: post.publishedAt,
  })
}

function formatDate(dateStr: string | undefined, locale: 'pt' | 'en'): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString(locale === 'pt' ? 'pt-PT' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params
  const post = await fetchPost(slug, locale)

  if (!post) notFound()

  const category = post.category as PopulatedCategory | null
  const tags = (post.tags ?? []) as PopulatedTag[]
  const relatedPosts = await fetchRelatedPosts(post.id, category?.id, locale)
  const contentHtml = serializeLexicalToHTML(post.content)
  const date = formatDate(post.publishedAt, locale)

  const jsonLd = blogPostJsonLd({
    title: post.title,
    description: '',
    url: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fabio.dev'}/${locale}/blog/${slug}`,
    imageUrl: post.coverImage?.url,
    publishedAt: post.publishedAt ?? new Date().toISOString(),
    locale,
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="px-4 sm:px-6 lg:px-8 py-16 max-w-3xl mx-auto">
        {/* Back link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] text-sm mb-10 transition-colors"
        >
          ← {locale === 'pt' ? 'Voltar ao blog' : 'Back to blog'}
        </Link>

        {/* Category */}
        {category && (
          <Link
            href={`/blog/category/${category.slug}`}
            className="inline-block px-3 py-1 rounded-full bg-[var(--color-primary-muted)] text-[var(--color-primary)] text-xs font-medium mb-4 hover:opacity-80 transition-opacity"
          >
            {category.name}
          </Link>
        )}

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-foreground)] mb-4 leading-tight">
          {post.title}
        </h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--color-muted-foreground)] mb-8">
          {date && <time dateTime={post.publishedAt}>{date}</time>}
          {post.readingTime !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {post.readingTime} {locale === 'pt' ? 'min de leitura' : 'min read'}
              </span>
            </>
          )}
        </div>

        {/* Cover image */}
        {post.coverImage?.url && (
          <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden mb-10 bg-[var(--color-muted)]">
            <Image
              src={post.coverImage.url}
              alt={post.coverImage.alt ?? post.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Rich text content */}
        <div
          className="prose prose-invert max-w-none prose-headings:text-[var(--color-foreground)] prose-p:text-[var(--color-muted-foreground)] prose-a:text-[var(--color-primary)] prose-strong:text-[var(--color-foreground)] prose-code:text-[var(--color-primary)] prose-pre:bg-[var(--color-muted)]"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-[var(--color-border)]">
            <p className="text-xs text-[var(--color-muted-foreground)] uppercase tracking-wider mb-3">
              Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/blog/tag/${tag.slug}`}
                  className="px-3 py-1 rounded-full text-sm bg-[var(--color-muted)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-primary-muted)] hover:text-[var(--color-primary)] transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Share links */}
        <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex items-center gap-4">
          <span className="text-xs text-[var(--color-muted-foreground)] uppercase tracking-wider">
            {locale === 'pt' ? 'Partilhar' : 'Share'}
          </span>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fabio.dev'}/${locale}/blog/${slug}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors"
            aria-label="Share on X (Twitter)"
          >
            X / Twitter
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fabio.dev'}/${locale}/blog/${slug}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-primary)] transition-colors"
            aria-label="Share on LinkedIn"
          >
            LinkedIn
          </a>
        </div>
      </article>

      {/* Related posts */}
      {relatedPosts.length > 0 && (
        <section
          className="px-4 sm:px-6 lg:px-8 py-16 max-w-3xl mx-auto border-t border-[var(--color-border)]"
          aria-labelledby="related-heading"
        >
          <h2
            id="related-heading"
            className="text-xl font-semibold text-[var(--color-foreground)] mb-8"
          >
            {locale === 'pt' ? 'Artigos relacionados' : 'Related articles'}
          </h2>
          <div className="flex flex-col gap-6">
            {relatedPosts.map((related) => (
              <Link
                key={related.id}
                href={`/blog/${related.slug}`}
                className="group flex items-start gap-4 hover:opacity-80 transition-opacity"
              >
                {(related.coverImage as PopulatedMedia | null)?.url && (
                  <div className="relative w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-[var(--color-muted)]">
                    <Image
                      src={(related.coverImage as PopulatedMedia).url}
                      alt={(related.coverImage as PopulatedMedia).alt ?? related.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--color-foreground)] group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
                    {related.title}
                  </p>
                  {related.publishedAt && (
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
                      {formatDate(related.publishedAt, locale)}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
