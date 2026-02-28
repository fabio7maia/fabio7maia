import { ScrollReveal } from '../motion/ScrollReveal'

type Card = {
  title: string
  metric?: string
  description?: string
  size?: 'sm' | 'md' | 'lg'
  icon?: string
}

type Props = {
  cards: Card[]
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'col-span-1 row-span-1',
  md: 'col-span-1 md:col-span-2 row-span-1',
  lg: 'col-span-1 md:col-span-2 row-span-2',
}

export function BentoGrid({ cards }: Props) {
  return (
    <section
      className="px-4 sm:px-6 lg:px-8 py-24 max-w-7xl mx-auto"
      aria-label="Proof of work highlights"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-[minmax(180px,auto)]">
        {cards.map((card, i) => (
          <ScrollReveal key={i} delay={i * 0.05} className={sizeClasses[card.size ?? 'md']}>
            <article
              className="h-full p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-glow)] transition-all duration-300 group cursor-default flex flex-col justify-between"
              tabIndex={0}
              aria-label={card.title}
            >
              {card.icon && (
                <span
                  className="text-2xl mb-4 block text-[var(--color-primary)]"
                  aria-hidden="true"
                >
                  {card.icon}
                </span>
              )}
              <div>
                {card.metric && (
                  <p className="text-3xl sm:text-4xl font-bold text-[var(--color-foreground)] mb-2 group-hover:text-[var(--color-primary)] transition-colors">
                    {card.metric}
                  </p>
                )}
                <h3 className="text-lg font-semibold text-[var(--color-foreground)] mb-2">
                  {card.title}
                </h3>
                {card.description && (
                  <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
                    {card.description}
                  </p>
                )}
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}
