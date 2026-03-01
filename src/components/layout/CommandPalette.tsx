'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Command } from 'cmdk'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import type { SearchResult } from '../../app/api/search/route'

type NavItem = {
  key: string
  href: string
  icon: string
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', href: '/', icon: '🏠' },
  { key: 'blog', href: '/blog', icon: '✍️' },
  { key: 'caseStudies', href: '/cases', icon: '📋' },
  { key: 'contact', href: '/#contact', icon: '✉️' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const locale = useLocale() as 'pt' | 'en'
  const t = useTranslations('commandPalette')
  const router = useRouter()

  // Mount guard for createPortal (SSR safety)
  useEffect(() => {
    setMounted(true)
  }, [])

  // Global keyboard shortcut + custom event
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    function onOpen() {
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('cmdk:open', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('cmdk:open', onOpen)
    }
  }, [])

  // Reset query when palette closes
  useEffect(() => {
    if (!open) {
      setQuery('')
      setResults([])
    }
  }, [open])

  // Debounced search
  useEffect(() => {
    if (!open || query.length < 2) {
      setResults([])
      return
    }
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setLoading(true)

    fetch(`/api/search?q=${encodeURIComponent(query)}&locale=${locale}`, {
      signal: abortRef.current.signal,
    })
      .then((res) => res.json())
      .then((data: { results: SearchResult[] }) => setResults(data.results))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [query, open, locale])

  const navigate = useCallback(
    (path: string) => {
      setOpen(false)
      router.push(`/${locale}${path}`)
    },
    [locale, router],
  )

  if (!mounted || !open) return null

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('trigger')}
      className="fixed inset-0 z-[200] flex items-start justify-center pt-[10vh] px-4"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Palette panel */}
      <div className="relative w-full max-w-xl bg-[var(--color-background)] border border-[var(--color-border)] rounded-2xl shadow-2xl overflow-hidden">
        <Command loop>
          {/* Input */}
          <div className="flex items-center gap-3 px-4 border-b border-[var(--color-border)]">
            <span className="text-[var(--color-muted-foreground)] text-lg" aria-hidden="true">
              🔍
            </span>
            <Command.Input
              autoFocus
              placeholder={t('placeholder')}
              value={query}
              onValueChange={setQuery}
              className="flex-1 h-14 bg-transparent text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] outline-none text-sm"
              aria-label={t('placeholder')}
            />
            <kbd
              className="hidden sm:flex text-[var(--color-muted-foreground)] text-xs border border-[var(--color-border)] rounded px-1.5 py-0.5 font-mono"
              aria-label="Press Escape to close"
            >
              ESC
            </kbd>
          </div>

          {/* Results list */}
          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-[var(--color-muted-foreground)]">
              {loading ? t('loading') : t('noResults')}
            </Command.Empty>

            {/* Navigation group */}
            <Command.Group
              heading={t('navigation')}
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--color-muted-foreground)] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider"
            >
              {NAV_ITEMS.map((item) => (
                <Command.Item
                  key={item.key}
                  value={t(item.key as Parameters<typeof t>[0])}
                  onSelect={() => navigate(item.href)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm text-[var(--color-foreground)] data-[selected=true]:bg-[var(--color-muted)] data-[selected=true]:text-[var(--color-primary)] transition-colors"
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {t(item.key as Parameters<typeof t>[0])}
                </Command.Item>
              ))}
            </Command.Group>

            {/* Search results group */}
            {results.length > 0 && (
              <Command.Group
                heading={t('results')}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--color-muted-foreground)] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider"
              >
                {results.map((result) => (
                  <Command.Item
                    key={result.id}
                    value={result.title}
                    onSelect={() =>
                      navigate(
                        result.type === 'post' ? `/blog/${result.slug}` : `/cases/${result.slug}`,
                      )
                    }
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm text-[var(--color-foreground)] data-[selected=true]:bg-[var(--color-muted)] data-[selected=true]:text-[var(--color-primary)] transition-colors"
                  >
                    <span aria-hidden="true">{result.type === 'post' ? '✍️' : '📋'}</span>
                    <span className="flex-1 line-clamp-1">{result.title}</span>
                    <span className="text-xs text-[var(--color-muted-foreground)]">
                      {result.type === 'post' ? t('post') : t('caseStudy')}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  )

  return createPortal(dialog, document.body)
}
