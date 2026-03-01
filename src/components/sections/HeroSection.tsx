'use client'

import { motion } from 'framer-motion'
import { Link } from '../../i18n/navigation'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type Props = {
  headline: string
  subheadline?: string
  ctaPrimary?: { label: string; href: string }
  ctaSecondary?: { label: string; href: string }
}

export function HeroSection({ headline, subheadline, ctaPrimary, ctaSecondary }: Props) {
  const prefersReducedMotion = useReducedMotion()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  }

  const MotionTag = prefersReducedMotion ? 'div' : motion.div

  return (
    <section
      className="relative min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden"
      aria-label="Hero"
    >
      {/* Subtle background gradient */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[var(--color-primary-muted)] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <MotionTag
        variants={prefersReducedMotion ? undefined : containerVariants}
        initial={prefersReducedMotion ? undefined : 'hidden'}
        animate={prefersReducedMotion ? undefined : 'visible'}
        className="relative z-10 text-center max-w-5xl mx-auto"
      >
        {/* Role badge */}
        <MotionTag
          variants={prefersReducedMotion ? undefined : itemVariants}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)] text-sm font-medium mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
          Senior Software Engineer
        </MotionTag>

        {/* Main headline */}
        <MotionTag variants={prefersReducedMotion ? undefined : itemVariants}>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-[var(--color-foreground)] leading-tight mb-6">
            {headline}
          </h1>
        </MotionTag>

        {/* Subheadline */}
        {subheadline && (
          <MotionTag variants={prefersReducedMotion ? undefined : itemVariants}>
            <p className="text-lg sm:text-xl text-[var(--color-muted-foreground)] max-w-2xl mx-auto mb-10 leading-relaxed">
              {subheadline}
            </p>
          </MotionTag>
        )}

        {/* CTAs */}
        <MotionTag
          variants={prefersReducedMotion ? undefined : itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          {ctaPrimary && (
            <Link
              href={ctaPrimary.href}
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-semibold text-base hover:bg-[var(--color-primary-hover)] transition-all duration-200 shadow-[var(--shadow-glow)]"
            >
              {ctaPrimary.label}
            </Link>
          )}
          {ctaSecondary && (
            <Link
              href={ctaSecondary.href}
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)] font-semibold text-base hover:bg-[var(--color-muted)] transition-all duration-200"
            >
              {ctaSecondary.label}
            </Link>
          )}
        </MotionTag>
      </MotionTag>
    </section>
  )
}
