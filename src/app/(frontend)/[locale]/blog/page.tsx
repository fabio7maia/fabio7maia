import type { Metadata } from 'next'
import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildMetadata } from '../../../../lib/seo'
import { extractExcerpt } from '../../../../lib/lexical-to-html'
import { Link } from '../../../../i18n/navigation'
import { ScrollReveal } from '../../../../components/motion/ScrollReveal'

const POSTS_PER_PAGE = 10

type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
  searchParams: Promise<{ page?: string; category?: string; tag?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return buildMetadata({
    title: 'Blog — Fábio',
    description:
      locale === 'pt'
        ? 'Artigos sobre engenharia de software, IA aplicada e transformação digital.'
        : 'Articles on software engineering, applied AI and digital transformation.',
    locale,
    path: '/blog',
  })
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
}

async function fetchPosts(locale: 'pt' | 'en', page: number, categoryId?: string, tagId?: string) {
  try {
    const payload = await getPayload({ config })
    return await payload.find({
      collection: 'posts',
      where: {
        status: { equals: 'published' },
        ...(categoryId ? { category: { equals: categoryId } } : {}),
        ...(tagId ? { tags: { in: [tagId] } } : {}),
      },
      sort: '-publishedAt',
      limit: POSTS_PER_PAGE,
      page,
      locale,
      depth: 2,
    })
  } catch {
    return { docs: [], totalDocs: 0, totalPages: 0, page: 1 }
  }
}

async function fetchBySlug(collection: 'categories' | 'tags', slug: string, locale: 'pt' | 'en') {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection,
      where: { slug: { equals: slug } },
      limit: 1,
      locale,
    })
    return (result.docs[0] ?? null) as { id: string; name: string; slug: string } | null
  } catch {
    return null
  }
}

function formatDate(dateStr: string | undefined, locale: 'pt' | 'en'): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString(locale === 'pt' ? 'pt-PT' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { locale } = await params
  const sp = await searchParams
  const page = Math.max(1, parseInt(sp.page ?? '1', 10))

  const [activeCategory, activeTag] = await Promise.all([
    sp.category ? fetchBySlug('categories', sp.category, locale) : null,
    sp.tag ? fetchBySlug('tags', sp.tag, locale) : null,
  ])

  const result = await fetchPosts(locale, page, activeCategory?.id, activeTag?.id)
  const posts = result.docs as unknown as Post[]
  const totalPages = (result.totalPages as number) ?? 0

  const subheading =
    locale === 'pt'
      ? 'Reflexões sobre engenharia, IA e transformação digital'
      : 'Thoughts on engineering, AI and digital transformation'

  const activeFilterLabel = activeCategory?.name ?? activeTag?.name

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-16 max-w-4xl mx-auto">
      <ScrollReveal>
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-[var(--color-foreground)] mb-3">Blog</h1>
          <p className="text-[var(--color-muted-foreground)] text-lg">{subheading}</p>
          {activeFilterLabel && (
            <div className="mt-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[var(--color-primary-muted)] text-[var(--color-primary)] text-sm font-medium">
                {activeFilterLabel}
              </span>
              <Link
                href="/blog"
                className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
              >
                ✕ {locale === 'pt' ? 'Limpar filtro' : 'Clear filter'}
              </Link>
            </div>
          )}
        </div>
      </ScrollReveal>

      {posts.length === 0 ? (
        <ScrollReveal>
          <p className="text-[var(--color-muted-foreground)]">
            {locale === 'pt' ? 'Nenhum artigo encontrado.' : 'No articles found.'}
          </p>
        </ScrollReveal>
      ) : (
        <div className="flex flex-col gap-10">
          {posts.map((post, i) => {
            const excerpt = extractExcerpt(post.content)
            const date = formatDate(post.publishedAt, locale)
            const tags = (post.tags ?? []) as PopulatedTag[]
            const category = post.category as PopulatedCategory | null

            return (
              <ScrollReveal key={post.id} delay={i * 0.05}>
                <article className="group flex flex-col sm:flex-row gap-6 pb-10 border-b border-[var(--color-border)] last:border-0 last:pb-0">
                  {post.coverImage?.url && (
                    <Link
                      href={`/blog/${post.slug}`}
                      className="flex-shrink-0"
                      aria-label={post.title}
                      tabIndex={-1}
                    >
                      <div className="relative w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-[var(--color-muted)]">
                        <Image
                          src={post.coverImage.url}
                          alt={post.coverImage.alt ?? post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 192px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </Link>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-muted-foreground)] mb-2">
                      {date && <time dateTime={post.publishedAt}>{date}</time>}
                      {post.readingTime !== undefined && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {post.readingTime} {locale === 'pt' ? 'min de leitura' : 'min read'}
                          </span>
                        </>
                      )}
                      {category && (
                        <>
                          <span aria-hidden="true">·</span>
                          <Link
                            href={`/blog/category/${category.slug}`}
                            className="hover:text-[var(--color-primary)] transition-colors"
                          >
                            {category.name}
                          </Link>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl font-semibold text-[var(--color-foreground)] mb-2 group-hover:text-[var(--color-primary)] transition-colors leading-snug">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>
                    {excerpt && (
                      <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-2 mb-3">
                        {excerpt}
                      </p>
                    )}
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {tags.map((tag) => (
                          <Link
                            key={tag.id}
                            href={`/blog/tag/${tag.slug}`}
                            className="px-2 py-0.5 rounded text-xs bg-[var(--color-muted)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-primary-muted)] hover:text-[var(--color-primary)] transition-colors"
                          >
                            #{tag.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            )
          })}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          className="mt-12 flex items-center justify-center gap-2"
          aria-label={locale === 'pt' ? 'Paginação' : 'Pagination'}
        >
          {page > 1 && (
            <Link
              href={`/blog?page=${page - 1}${sp.category ? `&category=${sp.category}` : ''}${sp.tag ? `&tag=${sp.tag}` : ''}`}
              className="px-4 py-2 rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-colors text-sm"
            >
              ← {locale === 'pt' ? 'Anterior' : 'Previous'}
            </Link>
          )}
          <span className="text-sm text-[var(--color-muted-foreground)] px-2">
            {locale === 'pt' ? `Página ${page} de ${totalPages}` : `Page ${page} of ${totalPages}`}
          </span>
          {page < totalPages && (
            <Link
              href={`/blog?page=${page + 1}${sp.category ? `&category=${sp.category}` : ''}${sp.tag ? `&tag=${sp.tag}` : ''}`}
              className="px-4 py-2 rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-colors text-sm"
            >
              {locale === 'pt' ? 'Seguinte' : 'Next'} →
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}
