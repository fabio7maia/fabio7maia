import type { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const BASE_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: '%s — Fábio',
    default: 'Fábio — Senior Software Engineer',
  },
  description:
    'Senior Software Engineer specialising in enterprise-scale digital transformation, AI R&D, and high-performance web applications.',
  authors: [{ name: 'Fábio' }],
  creator: 'Fábio',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: 'Fábio',
    locale: 'pt_PT',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@fabio7maia',
  },
}

type LocalisedMeta = {
  title: string
  description: string
  locale: 'pt' | 'en'
  path: string
  imageUrl?: string
  type?: 'website' | 'article'
  publishedAt?: string
}

export function buildMetadata({
  title,
  description,
  locale,
  path,
  imageUrl,
  type = 'website',
  publishedAt,
}: LocalisedMeta): Metadata {
  const url = `${SITE_URL}/${locale}${path}`
  const altLocale = locale === 'pt' ? 'en' : 'pt'
  const altUrl = `${SITE_URL}/${altLocale}${path}`
  const ogLocale = locale === 'pt' ? 'pt_PT' : 'en_US'

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        [locale]: url,
        [altLocale]: altUrl,
        'x-default': `${SITE_URL}/pt${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      locale: ogLocale,
      type,
      ...(imageUrl ? { images: [{ url: imageUrl, width: 1200, height: 630, alt: title }] } : {}),
      ...(publishedAt ? { publishedTime: publishedAt } : {}),
    },
    twitter: {
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  }
}

/**
 * JSON-LD structured data for the person (homepage)
 */
export function personJsonLd(locale: 'pt' | 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Fábio',
    url: `${SITE_URL}/${locale}`,
    sameAs: ['https://linkedin.com/in/fabio7maia', 'https://github.com/fabio7maia'],
    jobTitle: 'Senior Software Engineer',
    knowsAbout: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Digital Transformation', 'AI R&D'],
  }
}

/**
 * JSON-LD structured data for a blog post
 */
export function blogPostJsonLd({
  title,
  description,
  url,
  imageUrl,
  publishedAt,
  locale,
}: {
  title: string
  description: string
  url: string
  imageUrl?: string
  publishedAt: string
  locale: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    url,
    datePublished: publishedAt,
    author: {
      '@type': 'Person',
      name: 'Fábio',
    },
    inLanguage: locale,
    ...(imageUrl ? { image: imageUrl } : {}),
  }
}
