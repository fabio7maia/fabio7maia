import { describe, it, expect } from 'vitest'
import { serializeLexicalToHTML, extractExcerpt } from '../../src/lib/lexical-to-html'

function makeRoot(children: unknown[]) {
  return { root: { type: 'root', children } }
}

function text(t: string, format = 0) {
  return { type: 'text', text: t, format }
}

function para(children: unknown[]) {
  return { type: 'paragraph', children }
}

function heading(tag: string, children: unknown[]) {
  return { type: 'heading', tag, children }
}

function list(listType: 'bullet' | 'number', children: unknown[]) {
  return { type: 'list', listType, children }
}

function listitem(children: unknown[]) {
  return { type: 'listitem', children }
}

function link(url: string, children: unknown[]) {
  return { type: 'link', url, children }
}

function code(children: unknown[]) {
  return { type: 'code', children }
}

describe('serializeLexicalToHTML', () => {
  it('returns empty string for null/undefined', () => {
    expect(serializeLexicalToHTML(null)).toBe('')
    expect(serializeLexicalToHTML(undefined)).toBe('')
    expect(serializeLexicalToHTML('string')).toBe('')
  })

  it('returns empty string when root has no children', () => {
    expect(serializeLexicalToHTML({ root: { type: 'root', children: [] } })).toBe('')
  })

  it('serializes a paragraph with plain text', () => {
    const content = makeRoot([para([text('Hello world')])])
    expect(serializeLexicalToHTML(content)).toBe('<p>Hello world</p>')
  })

  it('applies bold formatting (format=1)', () => {
    const content = makeRoot([para([text('bold', 1)])])
    expect(serializeLexicalToHTML(content)).toContain('<strong>bold</strong>')
  })

  it('applies italic formatting (format=2)', () => {
    const content = makeRoot([para([text('italic', 2)])])
    expect(serializeLexicalToHTML(content)).toContain('<em>italic</em>')
  })

  it('applies inline code formatting (format=16)', () => {
    const content = makeRoot([para([text('code()', 16)])])
    expect(serializeLexicalToHTML(content)).toContain('<code class="inline-code">code()</code>')
  })

  it('applies strikethrough formatting (format=4)', () => {
    const content = makeRoot([para([text('strike', 4)])])
    expect(serializeLexicalToHTML(content)).toContain('<del>strike</del>')
  })

  it('serializes headings with correct tags', () => {
    const h2 = makeRoot([heading('h2', [text('Title')])])
    expect(serializeLexicalToHTML(h2)).toBe('<h2>Title</h2>')
    const h3 = makeRoot([heading('h3', [text('Subtitle')])])
    expect(serializeLexicalToHTML(h3)).toBe('<h3>Subtitle</h3>')
  })

  it('serializes unordered list', () => {
    const content = makeRoot([
      list('bullet', [listitem([text('Item 1')]), listitem([text('Item 2')])]),
    ])
    const html = serializeLexicalToHTML(content)
    expect(html).toContain('<ul>')
    expect(html).toContain('<li>Item 1</li>')
    expect(html).toContain('<li>Item 2</li>')
  })

  it('serializes ordered list', () => {
    const content = makeRoot([list('number', [listitem([text('Step 1')])])])
    expect(serializeLexicalToHTML(content)).toContain('<ol>')
  })

  it('serializes external links with target=_blank', () => {
    const content = makeRoot([para([link('https://example.com', [text('Click')])])])
    const html = serializeLexicalToHTML(content)
    expect(html).toContain('href="https://example.com"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('serializes internal links without target=_blank', () => {
    const content = makeRoot([para([link('/about', [text('About')])])])
    const html = serializeLexicalToHTML(content)
    expect(html).toContain('href="/about"')
    expect(html).not.toContain('target="_blank"')
  })

  it('serializes code blocks', () => {
    const content = makeRoot([code([text('const x = 1')])])
    expect(serializeLexicalToHTML(content)).toBe('<pre><code>const x = 1</code></pre>')
  })

  it('escapes HTML entities in text nodes', () => {
    const content = makeRoot([para([text('<script>alert("xss")</script>')])])
    const html = serializeLexicalToHTML(content)
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('handles horizontal rule', () => {
    const content = makeRoot([{ type: 'horizontalrule', children: [] }])
    expect(serializeLexicalToHTML(content)).toBe('<hr/>')
  })

  it('handles unknown node type by returning children', () => {
    const content = makeRoot([{ type: 'custom', children: [text('fallback')] }])
    expect(serializeLexicalToHTML(content)).toBe('fallback')
  })
})

describe('extractExcerpt', () => {
  it('returns empty string for null/undefined', () => {
    expect(extractExcerpt(null)).toBe('')
    expect(extractExcerpt(undefined)).toBe('')
  })

  it('returns full text when shorter than maxLength', () => {
    const content = makeRoot([para([text('Short text')])])
    expect(extractExcerpt(content)).toBe('Short text')
  })

  it('truncates at word boundary with ellipsis', () => {
    const longWords = Array(50).fill('word').join(' ')
    const content = makeRoot([para([text(longWords)])])
    const excerpt = extractExcerpt(content, 30)
    expect(excerpt.length).toBeLessThanOrEqual(33) // 30 + '…'
    expect(excerpt.endsWith('…')).toBe(true)
  })

  it('concatenates text from multiple paragraphs', () => {
    const content = makeRoot([para([text('First para')]), para([text('Second para')])])
    const excerpt = extractExcerpt(content, 500)
    expect(excerpt).toContain('First para')
    expect(excerpt).toContain('Second para')
  })
})
