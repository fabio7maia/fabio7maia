type LexicalNode = {
  type: string
  children?: LexicalNode[]
  text?: string
  format?: number
  url?: string
  tag?: string
  listType?: 'bullet' | 'check' | 'number'
  value?: string
}

type LexicalContent = {
  root?: LexicalNode
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function serializeNode(node: LexicalNode): string {
  if (node.type === 'text') {
    let text = escapeHtml(node.text ?? '')
    const fmt = node.format ?? 0
    // Lexical format bits: 1=Bold, 2=Italic, 4=Strikethrough, 8=Underline, 16=Code
    if (fmt & 16) text = `<code class="inline-code">${text}</code>`
    if (fmt & 4) text = `<del>${text}</del>`
    if (fmt & 8) text = `<u>${text}</u>`
    if (fmt & 1) text = `<strong>${text}</strong>`
    if (fmt & 2) text = `<em>${text}</em>`
    return text
  }

  const children = (node.children ?? []).map(serializeNode).join('')

  switch (node.type) {
    case 'paragraph':
      return `<p>${children || '<br/>'}</p>`
    case 'heading':
      return node.tag ? `<${node.tag}>${children}</${node.tag}>` : `<h2>${children}</h2>`
    case 'quote':
      return `<blockquote>${children}</blockquote>`
    case 'list':
      return node.listType === 'number' ? `<ol>${children}</ol>` : `<ul>${children}</ul>`
    case 'listitem':
      return `<li>${children}</li>`
    case 'link': {
      const href = escapeHtml(node.url ?? '#')
      const isExternal = href.startsWith('http')
      return isExternal
        ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${children}</a>`
        : `<a href="${href}">${children}</a>`
    }
    case 'code':
      return `<pre><code>${children}</code></pre>`
    case 'horizontalrule':
      return '<hr/>'
    case 'linebreak':
      return '<br/>'
    default:
      return children
  }
}

export function serializeLexicalToHTML(content: unknown): string {
  if (!content || typeof content !== 'object') return ''
  const { root } = content as LexicalContent
  if (!root || !root.children) return ''
  return root.children.map(serializeNode).join('')
}

export function extractExcerpt(content: unknown, maxLength = 200): string {
  if (!content || typeof content !== 'object') return ''
  const { root } = content as LexicalContent
  if (!root || !root.children) return ''

  function extractText(node: LexicalNode): string {
    if (node.type === 'text') return node.text ?? ''
    return (node.children ?? []).map(extractText).join(' ')
  }

  const text = root.children.map(extractText).join(' ').replace(/\s+/g, ' ').trim()

  if (text.length <= maxLength) return text
  const trimmed = text.substring(0, maxLength)
  return trimmed.substring(0, trimmed.lastIndexOf(' ')) + '…'
}
