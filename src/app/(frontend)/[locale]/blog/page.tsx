import type { Metadata } from 'next'
import { buildMetadata } from '../../../../lib/seo'
import { Link } from '../../../../i18n/navigation'

type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const titles = { pt: 'Blog — Fábio', en: 'Blog — Fábio' }
  const descriptions = {
    pt: 'Artigos sobre engenharia de software, IA aplicada e transformação digital.',
    en: 'Articles on software engineering, applied AI and digital transformation.',
  }
  return buildMetadata({
    title: titles[locale],
    description: descriptions[locale],
    locale,
    path: '/blog',
  })
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params

  // TODO M4: fetch posts from Payload
  // const payload = await getPayload({ config })
  // const { docs } = await payload.find({ collection: 'posts', where: { status: { equals: 'published' } }, locale, sort: '-publishedAt' })

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-16 max-w-4xl mx-auto">
      <p className="text-[var(--color-muted-foreground)] text-sm mb-4">
        {locale === 'pt' ? 'Blog' : 'Blog'}
      </p>
      <h1 className="text-4xl font-bold text-[var(--color-foreground)] mb-8">
        {locale === 'pt' ? 'Artigos' : 'Articles'}
      </h1>
      <p className="text-[var(--color-muted-foreground)] mb-8">
        {locale === 'pt'
          ? 'Artigos sobre engenharia de software, IA e transformação digital — em breve.'
          : 'Articles on software engineering, AI and digital transformation — coming soon.'}
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-[var(--color-primary)] hover:underline"
      >
        ← {locale === 'pt' ? 'Voltar ao início' : 'Back to home'}
      </Link>
    </div>
  )
}
