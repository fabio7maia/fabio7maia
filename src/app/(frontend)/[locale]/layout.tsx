import type { ReactNode } from 'react'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '../../../i18n/routing'
import { Header } from '../../../components/layout/Header'
import { Footer } from '../../../components/layout/Footer'
import { CommandPalette } from '../../../components/layout/CommandPalette'

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params

  // Reject unknown locales — triggers the nearest not-found page
  if (!routing.locales.includes(locale as 'pt' | 'en')) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <a href="#main-content" className="skip-to-content">
        {locale === 'pt' ? 'Ir para o conteúdo' : 'Skip to content'}
      </a>
      <Header />
      <main id="main-content">{children}</main>
      <Footer />
      <CommandPalette />
    </NextIntlClientProvider>
  )
}
