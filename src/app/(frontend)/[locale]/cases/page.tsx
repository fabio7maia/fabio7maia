import type { Metadata } from 'next'
import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildMetadata } from '../../../../lib/seo'
import { Link } from '../../../../i18n/navigation'
import { ScrollReveal } from '../../../../components/motion/ScrollReveal'

type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
}

type CaseStudy = {
  id: string
  title: string
  slug: string
  sector?: string
  challenge?: unknown
  coverImage?: { url: string; alt?: string } | null
  featured?: boolean
}

const SECTOR_LABELS: Record<string, { pt: string; en: string }> = {
  banking: { pt: 'Banca', en: 'Banking' },
  ai: { pt: 'Inteligência Artificial', en: 'Artificial Intelligence' },
  manufacturing: { pt: 'Manufactura', en: 'Manufacturing' },
  health: { pt: 'Saúde', en: 'Health' },
  retail: { pt: 'Retalho', en: 'Retail' },
  other: { pt: 'Outro', en: 'Other' },
}

async function fetchCaseStudies(locale: 'pt' | 'en'): Promise<CaseStudy[]> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'case-studies',
      sort: '-featured,-createdAt',
      limit: 100,
      locale,
      depth: 1,
    })
    return result.docs as unknown as CaseStudy[]
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return buildMetadata({
    title: locale === 'pt' ? 'Casos de Estudo — Fábio' : 'Case Studies — Fábio',
    description:
      locale === 'pt'
        ? 'Projetos que demonstram impacto real em transformação digital e engenharia de software.'
        : 'Projects that demonstrate real impact in digital transformation and software engineering.',
    locale,
    path: '/cases',
  })
}

export default async function CasesPage({ params }: Props) {
  const { locale } = await params
  const cases = await fetchCaseStudies(locale)

  const heading = locale === 'pt' ? 'Casos de Estudo' : 'Case Studies'
  const subheading =
    locale === 'pt'
      ? 'Projetos com impacto real em transformação digital e engenharia enterprise'
      : 'Projects with real impact in digital transformation and enterprise engineering'

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-16 max-w-7xl mx-auto">
      <ScrollReveal>
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-[var(--color-foreground)] mb-3">{heading}</h1>
          <p className="text-[var(--color-muted-foreground)] text-lg">{subheading}</p>
        </div>
      </ScrollReveal>

      {cases.length === 0 ? (
        <ScrollReveal>
          <p className="text-[var(--color-muted-foreground)]">
            {locale === 'pt' ? 'Casos de estudo a caminho.' : 'Case studies coming soon.'}
          </p>
        </ScrollReveal>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cases.map((cs, i) => {
            const sectorLabel = cs.sector ? (SECTOR_LABELS[cs.sector]?.[locale] ?? cs.sector) : null

            return (
              <ScrollReveal key={cs.id} delay={i * 0.05}>
                <Link
                  href={`/cases/${cs.slug}`}
                  className="group block rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden hover:border-[var(--color-primary)] transition-all duration-300 hover:shadow-[var(--shadow-card)]"
                  aria-label={cs.title}
                >
                  <div className="relative h-48 bg-[var(--color-muted)]">
                    {cs.coverImage?.url ? (
                      <Image
                        src={cs.coverImage.url}
                        alt={cs.coverImage.alt ?? cs.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-4xl opacity-20">📋</span>
                      </div>
                    )}
                    {cs.featured && (
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-foreground)] text-xs font-medium">
                          {locale === 'pt' ? 'Destaque' : 'Featured'}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    {sectorLabel && (
                      <p className="text-xs text-[var(--color-primary)] font-medium mb-2 uppercase tracking-wider">
                        {sectorLabel}
                      </p>
                    )}
                    <h2 className="font-semibold text-[var(--color-foreground)] group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
                      {cs.title}
                    </h2>
                  </div>
                </Link>
              </ScrollReveal>
            )
          })}
        </div>
      )}
    </div>
  )
}
