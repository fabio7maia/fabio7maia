import { useTranslations } from 'next-intl'
import { Link } from '../../i18n/navigation'

export function Footer() {
  const t = useTranslations('footer')
  const currentYear = new Date().getFullYear()

  return (
    <footer
      className="border-t border-[var(--color-border)] py-12 mt-auto"
      role="contentinfo"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            className="text-[var(--color-foreground)] font-bold text-base hover:text-[var(--color-primary)] transition-colors"
            aria-label="Fábio — home"
          >
            fábio<span className="text-[var(--color-primary)]">.</span>
          </Link>

          {/* Social links */}
          <nav aria-label="Social links" className="flex items-center gap-4">
            <a
              href="https://linkedin.com/in/fabio7maia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
              aria-label="LinkedIn profile (opens in new tab)"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/fabio7maia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
              aria-label="GitHub profile (opens in new tab)"
            >
              GitHub
            </a>
          </nav>

          {/* Copyright */}
          <p className="text-xs text-[var(--color-muted-foreground)]">
            &copy; {currentYear} Fábio. {t('copyright')}
          </p>
        </div>
      </div>
    </footer>
  )
}
