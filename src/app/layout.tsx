import type { Metadata } from 'next'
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
