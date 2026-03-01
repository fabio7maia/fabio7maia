import { describe, it, expect } from 'vitest'
import { buildMetadata, personJsonLd, blogPostJsonLd } from '../../src/lib/seo'

describe('buildMetadata', () => {
  it('generates correct canonical URL', () => {
    const meta = buildMetadata({
      title: 'Test',
      description: 'Desc',
      locale: 'pt',
      path: '/blog',
    })
    expect(meta.alternates?.canonical).toContain('/pt/blog')
  })

  it('generates hreflang alternates', () => {
    const meta = buildMetadata({
      title: 'Test',
      description: 'Desc',
      locale: 'en',
      path: '/cases/foo',
    })
    const languages = meta.alternates?.languages as Record<string, string>
    expect(languages['en']).toContain('/en/cases/foo')
    expect(languages['pt']).toContain('/pt/cases/foo')
    expect(languages['x-default']).toContain('/pt/cases/foo')
  })

  it('sets OpenGraph locale correctly for PT', () => {
    const meta = buildMetadata({ title: 'T', description: 'D', locale: 'pt', path: '' })
    const og = meta.openGraph as { locale?: string }
    expect(og.locale).toBe('pt_PT')
  })

  it('sets OpenGraph locale correctly for EN', () => {
    const meta = buildMetadata({ title: 'T', description: 'D', locale: 'en', path: '' })
    const og = meta.openGraph as { locale?: string }
    expect(og.locale).toBe('en_US')
  })

  it('includes OG image when provided', () => {
    const meta = buildMetadata({
      title: 'T',
      description: 'D',
      locale: 'pt',
      path: '',
      imageUrl: 'https://example.com/img.jpg',
    })
    const og = meta.openGraph as { images?: unknown[] }
    expect(og.images).toHaveLength(1)
  })
})

describe('personJsonLd', () => {
  it('returns valid schema.org Person', () => {
    const ld = personJsonLd('pt')
    expect(ld['@type']).toBe('Person')
    expect(ld.name).toBe('Fábio')
    expect(ld.url).toContain('/pt')
  })
})

describe('blogPostJsonLd', () => {
  it('returns valid schema.org BlogPosting', () => {
    const ld = blogPostJsonLd({
      title: 'My Post',
      description: 'A post',
      url: 'https://example.com/pt/blog/my-post',
      publishedAt: '2025-01-01',
      locale: 'pt',
    })
    expect(ld['@type']).toBe('BlogPosting')
    expect(ld.headline).toBe('My Post')
    expect(ld.author.name).toBe('Fábio')
  })
})
