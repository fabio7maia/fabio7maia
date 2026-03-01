import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '../../i18n/navigation'
import { ScrollReveal } from '../motion/ScrollReveal'

type CaseStudy = {
  id: string
  slug: string
  title: string
  client: string
  sector: string
  coverImage: { url: string; alt?: string }
  excerpt?: string
}

type Props = {
  caseStudies: CaseStudy[]
  title?: string
  subtitle?: string
}

const sectorLabels: Record<string, string> = {
  banking: 'Banking',
  'digital-transformation': 'Digital Transformation',
  manufacturing: 'Manufacturing',
  'ai-research': 'AI Research',
  other: 'Other',
}

export function CaseStudiesSection({ caseStudies, title, subtitle }: Props) {
  const t = useTranslations('nav')

  return (
    <section
      className="px-4 sm:px-6 lg:px-8 py-24 max-w-7xl mx-auto"
      aria-labelledby="case-studies-heading"
    >
      <ScrollReveal className="text-center mb-16">
        {title && (
          <h2
            id="case-studies-heading"
            className="text-3xl sm:text-4xl font-bold text-[var(--color-foreground)] mb-4"
          >
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="text-[var(--color-muted-foreground)] text-lg max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {caseStudies.map((cs, i) => (
          <ScrollReveal key={cs.id} delay={i * 0.1}>
            <article className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-glow)] transition-all duration-300">
              <Link href={`/cases/${cs.slug}`} aria-label={`View case study: ${cs.title}`}>
                {/* Cover image */}
                <div className="relative w-full aspect-video bg-[var(--color-muted)] overflow-hidden">
                  <Image
                    src={cs.coverImage.url}
                    alt={cs.coverImage.alt ?? cs.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-[var(--color-primary-muted)] text-[var(--color-primary)]">
                      {sectorLabels[cs.sector] ?? cs.sector}
                    </span>
                    <span className="text-xs text-[var(--color-muted-foreground)]">
                      {cs.client}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--color-foreground)] group-hover:text-[var(--color-primary)] transition-colors">
                    {cs.title}
                  </h3>
                  {cs.excerpt && (
                    <p className="mt-2 text-sm text-[var(--color-muted-foreground)] line-clamp-2">
                      {cs.excerpt}
                    </p>
                  )}
                </div>
              </Link>
            </article>
          </ScrollReveal>
        ))}
      </div>

      <div className="text-center">
        <Link
          href="/cases"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)] font-medium hover:bg-[var(--color-muted)] hover:border-[var(--color-primary)] transition-all"
        >
          {t('caseStudies')} →
        </Link>
      </div>
    </section>
  )
}
