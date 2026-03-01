import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildMetadata } from '../../../../../../lib/seo'
import { Link } from '../../../../../../i18n/navigation'
import BlogPage from '../../page'

type Props = {
  params: Promise<{ locale: 'pt' | 'en'; slug: string }>
  searchParams: Promise<{ page?: string }>
}

async function fetchCategory(slug: string, locale: 'pt' | 'en') {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
      limit: 1,
      locale,
    })
    return (result.docs[0] ?? null) as { id: string; name: string; slug: string } | null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const category = await fetchCategory(slug, locale)
  if (!category) return {}
  return buildMetadata({
    title:
      locale === 'pt' ? `Categoria: ${category.name} — Blog` : `Category: ${category.name} — Blog`,
    description:
      locale === 'pt'
        ? `Artigos na categoria ${category.name}.`
        : `Articles in category ${category.name}.`,
    locale,
    path: `/blog/category/${slug}`,
  })
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, slug } = await params
  const category = await fetchCategory(slug, locale)
  if (!category) notFound()

  const sp = await searchParams

  return (
    <div>
      {/* Breadcrumb */}
      <div className="px-4 sm:px-6 lg:px-8 pt-10 max-w-4xl mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-[var(--color-muted-foreground)] mb-0"
        >
          <Link href="/blog" className="hover:text-[var(--color-foreground)] transition-colors">
            Blog
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--color-foreground)]">{category.name}</span>
        </nav>
      </div>

      {/* Reuse blog listing with category filter */}
      <BlogPage params={params} searchParams={Promise.resolve({ ...sp, category: slug })} />
    </div>
  )
}
