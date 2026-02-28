'use client'

import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '../../i18n/navigation'
import { routing } from '../../i18n/routing'

const localeLabels: Record<string, string> = {
  pt: 'PT',
  en: 'EN',
}

export function LocaleSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  function handleChange(newLocale: string) {
    router.replace(pathname, { locale: newLocale as 'pt' | 'en' })
  }

  return (
    <div role="navigation" aria-label="Language switcher" className="flex items-center gap-1">
      {routing.locales.map((loc) => (
        <button
          key={loc}
          onClick={() => handleChange(loc)}
          aria-pressed={locale === loc}
          aria-label={`Switch to ${loc === 'pt' ? 'Português' : 'English'}`}
          className={[
            'px-2 py-1 text-sm font-medium rounded transition-colors',
            locale === loc
              ? 'text-[var(--color-foreground)] bg-[var(--color-muted)]'
              : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]',
          ].join(' ')}
        >
          {localeLabels[loc]}
        </button>
      ))}
    </div>
  )
}
