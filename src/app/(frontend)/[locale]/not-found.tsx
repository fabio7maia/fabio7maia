import { useTranslations } from 'next-intl'
import { Link } from '../../../i18n/navigation'

export default function NotFound() {
  const t = useTranslations('404')

  return (
    <section
      className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center"
      aria-labelledby="not-found-heading"
    >
      <p className="text-[var(--color-primary)] text-7xl font-bold mb-6" aria-hidden="true">
        404
      </p>
      <h1 id="not-found-heading" className="text-3xl font-bold text-[var(--color-foreground)] mb-4">
        {t('title')}
      </h1>
      <p className="text-[var(--color-muted-foreground)] mb-8 max-w-md">{t('description')}</p>
      <Link
        href="/"
        className="inline-flex items-center px-6 py-3 rounded bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-medium hover:bg-[var(--color-primary-hover)] transition-colors"
      >
        {t('back')}
      </Link>
    </section>
  )
}
