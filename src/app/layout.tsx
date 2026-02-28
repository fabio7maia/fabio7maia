import type { Metadata } from 'next'
import { headers } from 'next/headers'
import './globals.css'

export const metadata: Metadata = {
  title: {
    template: '%s — Fábio',
    default: 'Fábio — Senior Software Engineer',
  },
  description:
    'Senior Software Engineer specialising in enterprise-scale digital transformation, AI R&D, and high-performance web applications.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // next-intl middleware sets X-NEXT-INTL-LOCALE on every frontend request.
  // Admin routes don't go through the middleware, so they fall back to 'pt'.
  const heads = await headers()
  const locale = heads.get('X-NEXT-INTL-LOCALE') ?? 'pt'

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
