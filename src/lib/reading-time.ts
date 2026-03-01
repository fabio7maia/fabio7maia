/**
 * Calculate reading time in minutes from a Payload richText (Lexical) value.
 * Falls back to a simple string word count for other content types.
 */
export function calculateReadingTime(content: unknown): number {
  const WORDS_PER_MINUTE = 200

  let text = ''

  if (typeof content === 'string') {
    text = content
  } else if (content && typeof content === 'object') {
    // Lexical editor JSON — extract all text recursively
    text = extractLexicalText(content as Record<string, unknown>)
  }

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE))
}

function extractLexicalText(node: Record<string, unknown>): string {
  if (typeof node.text === 'string') return node.text

  const parts: string[] = []

  if (Array.isArray(node.children)) {
    for (const child of node.children as Record<string, unknown>[]) {
      parts.push(extractLexicalText(child))
    }
  }

  if (Array.isArray(node.root)) {
    for (const child of node.root as Record<string, unknown>[]) {
      parts.push(extractLexicalText(child))
    }
  }

  // Handle Lexical root node
  if (node.root && typeof node.root === 'object') {
    parts.push(extractLexicalText(node.root as Record<string, unknown>))
  }

  return parts.join(' ')
}
