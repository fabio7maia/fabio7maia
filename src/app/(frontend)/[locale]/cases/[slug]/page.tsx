import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildMetadata } from '../../../../../lib/seo'
import { serializeLexicalToHTML } from '../../../../../lib/lexical-to-html'
import { Link } from '../../../../../i18n/navigation'
import { ScrollReveal } from '../../../../../components/motion/ScrollReveal'
import { CountUp } from '../../../../../components/motion/CountUp'

type Props = {
  params: Promise<{ locale: 'pt' | 'en'; slug: string }>
}

type Metric = { label: string; value: string; suffix?: string }
type TechItem = { name: string }
type Media = { url: string; alt?: string }
type OgMeta = { title?: string; description?: string; image?: Media | null }

type CaseStudy = {
  id: string
  title: string
  slug: string
  client: string
  sector: string
  challenge: unknown
  solution: unknown
  results: unknown
  metrics?: Metric[]
  techStack?: TechItem[]
  coverImage?: Media | null
  meta?: OgMeta
}

const SECTOR_LABELS: Record<string, { pt: string; en: string }> = {
  banking: { pt: 'Banca', en: 'Banking' },
  'digital-transformation': { pt: 'Transformação Digital', en: 'Digital Transformation' },
  manufacturing: { pt: 'Manufactura', en: 'Manufacturing' },
  'ai-research': { pt: 'IA & Investigação', en: 'AI Research' },
  other: { pt: 'Outro', en: 'Other' },
}

async function fetchCase(slug: string, locale: 'pt' | 'en'): Promise<CaseStudy | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'case-studies',
      where: { slug: { equals: slug } },
      limit: 1,
      locale,
      depth: 2,
    })
    return (result.docs[0] ?? null) as CaseStudy | null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const cs = await fetchCase(slug, locale)
  if (!cs) return {}
  return buildMetadata({
    title: cs.meta?.title ?? cs.title,
    description: cs.meta?.description ?? '',
    locale,
    path: `/cases/${slug}`,
    imageUrl: (cs.meta?.image ?? cs.coverImage)?.url,
  })
}

export default async function CaseStudyDetailPage({ params }: Props) {
  const { locale, slug } = await params
  const cs = await fetchCase(slug, locale)
  if (!cs) notFound()

  const sectorLabel = SECTOR_LABELS[cs.sector]?.[locale] ?? cs.sector
  const challengeHtml = serializeLexicalToHTML(cs.challenge)
  const solutionHtml = serializeLexicalToHTML(cs.solution)
  const resultsHtml = serializeLexicalToHTML(cs.results)
  const metrics = cs.metrics ?? []
  const techStack = cs.techStack ?? []

  const labels = {
    challenge: locale === 'pt' ? 'O Desafio' : 'The Challenge',
    solution: locale === 'pt' ? 'A Solução' : 'The Solution',
    results: locale === 'pt' ? 'Resultados' : 'Results',
    keyMetrics: locale === 'pt' ? 'Métricas Chave' : 'Key Metrics',
    techStack: locale === 'pt' ? 'Stack Tecnológica' : 'Tech Stack',
    client: locale === 'pt' ? 'Cliente' : 'Client',
    back: locale === 'pt' ? 'Voltar aos casos' : 'Back to cases',
  }

  return (
    <div>
      <section>
        {cs.coverImage?.url && (
          <div className="relative w-full h-64 sm:h-80 lg:h-96">
            <Image
              src={cs.coverImage.url}
              alt={cs.coverImage.alt ?? cs.title}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-background)] via-[var(--color-background)]/40 to-transparent" />
          </div>
        )}
        <div className="px-4 sm:px-6 lg:px-8 py-12 max-w-4xl mx-auto">
          <Link
            href="/cases"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors mb-6"
          >
            ← {labels.back}
          </Link>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-[var(--color-primary-muted)] text-[var(--color-primary)] text-xs font-medium uppercase tracking-wider">
              {sectorLabel}
            </span>
            <span className="text-sm text-[var(--color-muted-foreground)]">
              {labels.client}:{' '}
              <strong className="text-[var(--color-foreground)]">{cs.client}</strong>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-foreground)] leading-tight">
            {cs.title}
          </h1>
        </div>
      </section>

      {metrics.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 py-8 max-w-4xl mx-auto">
          <ScrollReveal>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)] mb-6">
              {labels.keyMetrics}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {metrics.map((m, i) => {
                const num = parseInt(m.value.replace(/\D/g, ''), 10) || 0
                const suffix = m.suffix ?? m.value.replace(/\d/g, '')
                return (
                  <div
                    key={i}
                    className="p-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] text-center"
                  >
                    <p className="text-3xl font-bold text-[var(--color-primary)] mb-1">
                      <CountUp value={num} suffix={suffix} />
                    </p>
                    <p className="text-xs text-[var(--color-muted-foreground)]">{m.label}</p>
                  </div>
                )
              })}
            </div>
          </ScrollReveal>
        </section>
      )}

      <div className="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-16 pb-24">
        {challengeHtml && (
          <ScrollReveal>
            <section aria-labelledby="challenge-heading">
              <h2
                id="challenge-heading"
                className="text-xl font-semibold text-[var(--color-foreground)] mb-4 flex items-center gap-2"
              >
                <span aria-hidden="true">⚡</span> {labels.challenge}
              </h2>
              <div
                className="prose prose-invert max-w-none prose-p:text-[var(--color-muted-foreground)]"
                dangerouslySetInnerHTML={{ __html: challengeHtml }}
              />
            </section>
          </ScrollReveal>
        )}

        {solutionHtml && (
          <ScrollReveal delay={0.1}>
            <section aria-labelledby="solution-heading">
              <h2
                id="solution-heading"
                className="text-xl font-semibold text-[var(--color-foreground)] mb-4 flex items-center gap-2"
              >
                <span aria-hidden="true">🔧</span> {labels.solution}
              </h2>
              <div
                className="prose prose-invert max-w-none prose-p:text-[var(--color-muted-foreground)]"
                dangerouslySetInnerHTML={{ __html: solutionHtml }}
              />
            </section>
          </ScrollReveal>
        )}

        {resultsHtml && (
          <ScrollReveal delay={0.2}>
            <section aria-labelledby="results-heading">
              <h2
                id="results-heading"
                className="text-xl font-semibold text-[var(--color-foreground)] mb-4 flex items-center gap-2"
              >
                <span aria-hidden="true">📈</span> {labels.results}
              </h2>
              <div
                className="prose prose-invert max-w-none prose-p:text-[var(--color-muted-foreground)]"
                dangerouslySetInnerHTML={{ __html: resultsHtml }}
              />
            </section>
          </ScrollReveal>
        )}

        {techStack.length > 0 && (
          <ScrollReveal delay={0.3}>
            <section aria-labelledby="tech-heading">
              <h2
                id="tech-heading"
                className="text-xl font-semibold text-[var(--color-foreground)] mb-4"
              >
                {labels.techStack}
              </h2>
              <div className="flex flex-wrap gap-2">
                {techStack.map((t, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-sm text-[var(--color-foreground)]"
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}
      </div>
    </div>
  )
}
