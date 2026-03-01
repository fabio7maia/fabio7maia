'use client'

import { useTranslations } from 'next-intl'

export function CommandPaletteTrigger() {
  const t = useTranslations('commandPalette')

  function open() {
    window.dispatchEvent(new CustomEvent('cmdk:open'))
  }

  return (
    <button
      onClick={open}
      className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)] text-sm hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors"
      aria-label={t('trigger')}
      aria-keyshortcuts="Meta+k Control+k"
    >
      <span>{t('trigger')}</span>
      <kbd
        className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs border border-[var(--color-border)] font-mono"
        aria-hidden="true"
      >
        ⌘K
      </kbd>
    </button>
  )
}
