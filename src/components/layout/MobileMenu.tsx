'use client'

import { useState, useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '../../i18n/navigation'
import { LocaleSwitcher } from './LocaleSwitcher'

type NavItem = { label: string; href: string }

type Props = {
  items: NavItem[]
}

export function MobileMenu({ items }: Props) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const menuRef = useRef<HTMLDivElement>(null)
  const t = useTranslations('nav')

  // Close on route change
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div ref={menuRef}>
      <button
        aria-label={open ? t('closeMenu') : t('openMenu')}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="md:hidden p-2 rounded text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
      >
        <span aria-hidden="true" className="block w-5 h-0.5 bg-current mb-1" />
        <span aria-hidden="true" className="block w-5 h-0.5 bg-current mb-1" />
        <span aria-hidden="true" className="block w-5 h-0.5 bg-current" />
      </button>

      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-label="Navigation menu"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[var(--color-background)] flex flex-col pt-20 px-6"
        >
          <button
            aria-label={t('closeMenu')}
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 p-2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
          >
            ✕
          </button>

          <nav aria-label="Mobile navigation">
            <ul className="flex flex-col gap-4 list-none p-0 m-0">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-2xl font-semibold text-[var(--color-foreground)] hover:text-[var(--color-primary)] transition-colors block py-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-8">
            <LocaleSwitcher />
          </div>
        </div>
      )}
    </div>
  )
}
