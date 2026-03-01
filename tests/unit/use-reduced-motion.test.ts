import { describe, it, expect, vi, afterEach } from 'vitest'
import React from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { act } from 'react'
import { useReducedMotion } from '../../src/hooks/useReducedMotion'

type MQL = {
  matches: boolean
  addEventListener: ReturnType<typeof vi.fn>
  removeEventListener: ReturnType<typeof vi.fn>
  _fire: (m: boolean) => void
}

function createMatchMedia(matches: boolean): [ReturnType<typeof vi.fn>, MQL] {
  const listeners: Array<(e: { matches: boolean }) => void> = []
  const mql: MQL = {
    matches,
    addEventListener: vi.fn((event: string, cb: (e: { matches: boolean }) => void) => {
      if (event === 'change') listeners.push(cb)
    }),
    removeEventListener: vi.fn(),
    _fire: (newMatches: boolean) => listeners.forEach((cb) => cb({ matches: newMatches })),
  }
  const mock = vi.fn().mockReturnValue(mql)
  return [mock, mql]
}

function TestComponent({ onResult }: { onResult: (v: boolean) => void }) {
  const result = useReducedMotion()
  onResult(result)
  return null
}

describe('useReducedMotion', () => {
  const original = window.matchMedia
  let container: HTMLDivElement
  let root: Root

  afterEach(() => {
    act(() => {
      root?.unmount()
    })
    container?.remove()
    Object.defineProperty(window, 'matchMedia', { writable: true, value: original })
    vi.restoreAllMocks()
  })

  function render(onResult: (v: boolean) => void) {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => {
      root.render(React.createElement(TestComponent, { onResult }))
    })
  }

  it('returns false when prefers-reduced-motion is not active', () => {
    const [mock] = createMatchMedia(false)
    Object.defineProperty(window, 'matchMedia', { writable: true, value: mock })
    let result: boolean | undefined
    render((v) => {
      result = v
    })
    expect(result).toBe(false)
  })

  it('returns true when prefers-reduced-motion is active', () => {
    const [mock] = createMatchMedia(true)
    Object.defineProperty(window, 'matchMedia', { writable: true, value: mock })
    let result: boolean | undefined
    render((v) => {
      result = v
    })
    expect(result).toBe(true)
  })

  it('reacts to media query change events', () => {
    const [mock, mql] = createMatchMedia(false)
    Object.defineProperty(window, 'matchMedia', { writable: true, value: mock })
    let result: boolean | undefined
    render((v) => {
      result = v
    })
    expect(result).toBe(false)

    act(() => {
      mql._fire(true)
    })
    expect(result).toBe(true)
  })
})
