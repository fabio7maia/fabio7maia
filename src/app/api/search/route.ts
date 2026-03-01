import { type NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export type SearchResult = {
  id: string
  type: 'post' | 'case-study'
  title: string
  slug: string
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const q = searchParams.get('q')?.trim() ?? ''
  const locale = (searchParams.get('locale') ?? 'pt') as 'pt' | 'en'

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] })
  }

  try {
    const payload = await getPayload({ config })

    const [postsResult, casesResult] = await Promise.all([
      payload.find({
        collection: 'posts',
        where: { status: { equals: 'published' }, title: { like: q } },
        limit: 5,
        locale,
        depth: 0,
      }),
      payload.find({
        collection: 'case-studies',
        where: { title: { like: q } },
        limit: 5,
        locale,
        depth: 0,
      }),
    ])

    type RawDoc = { id: string; title: string; slug: string }

    const results: SearchResult[] = [
      ...(postsResult.docs as RawDoc[]).map((p) => ({
        id: String(p.id),
        type: 'post' as const,
        title: p.title,
        slug: p.slug,
      })),
      ...(casesResult.docs as RawDoc[]).map((c) => ({
        id: String(c.id),
        type: 'case-study' as const,
        title: c.title,
        slug: c.slug,
      })),
    ]

    return NextResponse.json({ results }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ results: [] })
  }
}
