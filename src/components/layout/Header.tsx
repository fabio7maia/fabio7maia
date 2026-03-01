import { useTranslations } from 'next-intl'
import { Link } from '../../i18n/navigation'
import { LocaleSwitcher } from './LocaleSwitcher'
import { MobileMenu } from './MobileMenu'
import { CommandPaletteTrigger } from './CommandPaletteTrigger'

export function Header() {
  const t = useTranslations('nav')

  const navItems = [
    { label: t('caseStudies'), href: '/cases' },
    { label: t('blog'), href: '/blog' },
    { label: t('contact'), href: '/#contact' },
  ]

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-[var(--color-border)] bg-[var(--color-background)]/80 backdrop-blur-sm"
      role="banner"
    >
      <nav
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16"
        aria-label="Main navigation"
      >
        {/* Logo / Wordmark */}
        <Link
          href="/"
          aria-label="Fábio — home"
          className="text-[var(--color-foreground)] font-bold text-lg tracking-tight hover:text-[var(--color-primary)] transition-colors"
        >
          fábio<span className="text-[var(--color-primary)]">.</span>
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-6 list-none p-0 m-0">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side: search + locale switcher + CTA + mobile toggle */}
        <div className="flex items-center gap-3">
          <CommandPaletteTrigger />
          <div className="hidden md:block">
            <LocaleSwitcher />
          </div>

          <Link
            href="/#contact"
            className="hidden md:inline-flex items-center px-4 py-2 rounded text-sm font-medium bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            {t('contact')}
          </Link>

          <MobileMenu items={navItems} />
        </div>
      </nav>
    </header>
  )
}
