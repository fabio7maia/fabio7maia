import type { Metadata } from 'next'
import { buildMetadata, personJsonLd } from '../../../lib/seo'

type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params

  const titles = {
    pt: 'Fábio — Senior Software Engineer',
    en: 'Fábio — Senior Software Engineer',
  }
  const descriptions = {
    pt: 'Transformação digital enterprise, IA aplicada e engenharia de software de alto desempenho.',
    en: 'Enterprise digital transformation, applied AI and high-performance software engineering.',
  }

  return buildMetadata({
    title: titles[locale],
    description: descriptions[locale],
    locale,
    path: '',
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  const jsonLd = personJsonLd(locale)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section
        style={{ padding: '6rem 2rem', textAlign: 'center', maxWidth: '48rem', margin: '0 auto' }}
        aria-label="Homepage placeholder"
      >
        <h1
          style={{
            fontSize: '2.5rem',
            fontWeight: 700,
            marginBottom: '1rem',
            letterSpacing: '-0.02em',
          }}
        >
          Fábio — Senior Software Engineer
        </h1>
        <p style={{ fontSize: '1.125rem', opacity: 0.6, lineHeight: 1.7 }}>
          {locale === 'pt'
            ? 'Página em construção — milestones a caminho.'
            : 'Page under construction — milestones in progress.'}
        </p>
      </section>
    </>
  )
}
