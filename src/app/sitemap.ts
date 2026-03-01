import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fabio.dev'
const locales = ['pt', 'en'] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...locales.flatMap((locale) => [
      {
        url: `${SITE_URL}/${locale}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 1,
      },
      {
        url: `${SITE_URL}/${locale}/blog`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.9,
      },
      {
        url: `${SITE_URL}/${locale}/cases`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      },
    ]),
  ]

  try {
    const payload = await getPayload({ config })

    // Fetch all published posts slugs (only need slug + updatedAt)
    const [postsResult, casesResult] = await Promise.all([
      payload.find({
        collection: 'posts',
        where: { status: { equals: 'published' } },
        limit: 1000,
        select: { slug: true, updatedAt: true },
        depth: 0,
      }),
      payload.find({
        collection: 'case-studies',
        limit: 1000,
        select: { slug: true, updatedAt: true },
        depth: 0,
      }),
    ])

    type SlugDoc = { slug: string; updatedAt?: string }

    const postRoutes: MetadataRoute.Sitemap = (postsResult.docs as SlugDoc[]).flatMap((post) =>
      locales.map((locale) => ({
        url: `${SITE_URL}/${locale}/blog/${post.slug}`,
        lastModified: post.updatedAt ? new Date(post.updatedAt) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    )

    const caseRoutes: MetadataRoute.Sitemap = (casesResult.docs as SlugDoc[]).flatMap((cs) =>
      locales.map((locale) => ({
        url: `${SITE_URL}/${locale}/cases/${cs.slug}`,
        lastModified: cs.updatedAt ? new Date(cs.updatedAt) : new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      })),
    )

    return [...staticRoutes, ...postRoutes, ...caseRoutes]
  } catch {
    // Fallback to static routes if DB is unavailable
    return staticRoutes
  }
}
