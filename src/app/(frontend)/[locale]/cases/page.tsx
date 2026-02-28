import type { Metadata } from 'next'
import { buildMetadata } from '../../../../lib/seo'

type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
}

const titles = { pt: 'Casos de Estudo', en: 'Case Studies' }
const descriptions = {
  pt: 'Projetos que mostram impacto real em transformação digital e engenharia de software.',
  en: 'Projects that demonstrate real impact in digital transformation and software engineering.',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return buildMetadata({
    title: titles[locale],
    description: descriptions[locale],
    locale,
    path: '/cases',
  })
}

// Placeholder listing — real data fetched from Payload in M3 full implementation
export default async function CasesPage({ params }: Props) {
  const { locale } = await params

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-16 max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold text-[var(--color-foreground)] mb-4">{titles[locale]}</h1>
      <p className="text-[var(--color-muted-foreground)] mb-12">{descriptions[locale]}</p>
      <p className="text-[var(--color-muted-foreground)]">
        {locale === 'pt' ? 'Casos de estudo a caminho.' : 'Case studies coming soon.'}
      </p>
    </div>
  )
}
