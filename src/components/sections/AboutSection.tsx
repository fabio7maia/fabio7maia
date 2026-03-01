import { ScrollReveal } from '../motion/ScrollReveal'
import { CountUp } from '../motion/CountUp'

type Metric = {
  value: string
  label: string
}

type Props = {
  title?: string
  metrics?: Metric[]
}

function parseMetricValue(raw: string): { num: number; suffix: string } {
  const match = raw.match(/^(\d+)(.*)$/)
  if (!match) return { num: 0, suffix: raw }
  return { num: parseInt(match[1], 10), suffix: match[2] }
}

export function AboutSection({ title, metrics }: Props) {
  return (
    <section
      className="px-4 sm:px-6 lg:px-8 py-24 max-w-7xl mx-auto"
      aria-labelledby="about-heading"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Bio side */}
        <ScrollReveal>
          <div>
            {title && (
              <h2
                id="about-heading"
                className="text-3xl sm:text-4xl font-bold text-[var(--color-foreground)] mb-6"
              >
                {title}
              </h2>
            )}
            <div className="prose prose-invert max-w-none">
              <p className="text-[var(--color-muted-foreground)] text-lg leading-relaxed mb-4">
                Senior Software Engineer with 10+ years building enterprise-grade platforms at
                scale. I&apos;ve led teams of up to 50 engineers at Millennium BCP, delivered
                cross-sector digital transformations, and applied AI R&amp;D in production
                environments.
              </p>
              <p className="text-[var(--color-muted-foreground)] text-base leading-relaxed">
                My approach combines deep technical expertise with product thinking — shipping
                performant, accessible, and maintainable systems that move the needle on real
                business outcomes.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Metrics side */}
        {metrics && metrics.length > 0 && (
          <ScrollReveal delay={0.2}>
            <div className="grid grid-cols-2 gap-6">
              {metrics.map((m, i) => {
                const { num, suffix } = parseMetricValue(m.value)
                return (
                  <div
                    key={i}
                    className="p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] text-center"
                  >
                    <p className="text-4xl font-bold text-[var(--color-primary)] mb-2">
                      <CountUp value={num} suffix={suffix} />
                    </p>
                    <p className="text-sm text-[var(--color-muted-foreground)]">{m.label}</p>
                  </div>
                )
              })}
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  )
}
