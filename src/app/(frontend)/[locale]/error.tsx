'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'

type Props = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: Props) {
  const t = useTranslations('errors')

  useEffect(() => {
    // Log to error monitoring (Sentry added in M6)
    console.error('[Error boundary]', error)
  }, [error])

  return (
    <section
      className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center"
      aria-labelledby="error-heading"
      role="alert"
    >
      <p className="text-[var(--color-error)] text-7xl font-bold mb-6" aria-hidden="true">
        ⚠
      </p>
      <h1 id="error-heading" className="text-3xl font-bold text-[var(--color-foreground)] mb-4">
        {t('title')}
      </h1>
      <p className="text-[var(--color-muted-foreground)] mb-8 max-w-md">{t('description')}</p>
      <button
        onClick={reset}
        className="inline-flex items-center px-6 py-3 rounded bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
      >
        {t('retry')}
      </button>
    </section>
  )
}
