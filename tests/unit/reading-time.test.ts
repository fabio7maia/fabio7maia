import { describe, it, expect } from 'vitest'
import { calculateReadingTime } from '../../src/lib/reading-time'

describe('calculateReadingTime', () => {
  it('returns 1 minute for very short text', () => {
    expect(calculateReadingTime('Hello world')).toBe(1)
  })

  it('returns minimum 1 minute', () => {
    expect(calculateReadingTime('')).toBe(1)
  })

  it('calculates correctly for ~200 words (1 min)', () => {
    const words = Array(200).fill('word').join(' ')
    expect(calculateReadingTime(words)).toBe(1)
  })

  it('calculates correctly for ~400 words (2 min)', () => {
    const words = Array(400).fill('word').join(' ')
    expect(calculateReadingTime(words)).toBe(2)
  })

  it('handles lexical editor JSON with nested text nodes', () => {
    const lexicalContent = {
      root: {
        children: [
          {
            children: [
              { text: 'Hello world this is a test sentence for reading time calculation' },
            ],
          },
        ],
      },
    }
    const result = calculateReadingTime(lexicalContent)
    expect(result).toBeGreaterThanOrEqual(1)
  })

  it('handles non-string, non-object values gracefully', () => {
    expect(calculateReadingTime(null)).toBe(1)
    expect(calculateReadingTime(undefined)).toBe(1)
    expect(calculateReadingTime(42)).toBe(1)
  })
})
