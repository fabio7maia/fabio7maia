import type { Metadata } from 'next'
import { buildMetadata } from '../../../../../lib/seo'
import { Link } from '../../../../../i18n/navigation'

type Props = {
  params: Promise<{ locale: 'pt' | 'en'; slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  return buildMetadata({
    title: slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
    description: locale === 'pt' ? 'Artigo do blog' : 'Blog post',
    locale,
    path: `/blog/${slug}`,
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params

  // TODO M4: fetch post from Payload by slug
  // const payload = await getPayload({ config })
  // const { docs } = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, locale })
  // if (!docs[0]) notFound()

  return (
    <article className="px-4 sm:px-6 lg:px-8 py-16 max-w-4xl mx-auto">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] text-sm mb-8 transition-colors"
      >
        ← {locale === 'pt' ? 'Voltar ao blog' : 'Back to blog'}
      </Link>
      <p className="text-[var(--color-muted-foreground)] text-sm mb-4">
        {locale === 'pt' ? 'Artigo' : 'Article'}
      </p>
      <h1 className="text-4xl font-bold text-[var(--color-foreground)] mb-8 capitalize">
        {slug.replace(/-/g, ' ')}
      </h1>
      <p className="text-[var(--color-muted-foreground)]">
        {locale === 'pt' ? 'Conteúdo do artigo a caminho.' : 'Article content coming soon.'}
      </p>
    </article>
  )
}
