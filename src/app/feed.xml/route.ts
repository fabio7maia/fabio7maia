import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { extractExcerpt } from '../../lib/lexical-to-html'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fabio.dev'
const FEED_TITLE = 'Fábio — Blog'
const FEED_DESCRIPTION = 'Articles on software engineering, applied AI and digital transformation.'
const AUTHOR = 'Fábio'

type Post = {
  id: string
  title: string
  slug: string
  content: unknown
  publishedAt?: string
  updatedAt?: string
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildRss(posts: Post[]): string {
  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/en/blog/${post.slug}`
      const description = extractExcerpt(post.content, 300)
      const pubDate = post.publishedAt
        ? new Date(post.publishedAt).toUTCString()
        : new Date().toUTCString()

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(AUTHOR)}</author>
    </item>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(FEED_TITLE)}</title>
    <link>${SITE_URL}/en/blog</link>
    <description>${escapeXml(FEED_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`
}

export async function GET() {
  let posts: Post[] = []

  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'posts',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 20,
      locale: 'en',
      depth: 0,
    })
    posts = result.docs as unknown as Post[]
  } catch {
    posts = []
  }

  const xml = buildRss(posts)

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
