import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the Resend class before importing the module
vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: vi.fn() },
  })),
}))

describe('getResendClient', () => {
  beforeEach(() => {
    vi.resetModules()
    delete process.env.RESEND_API_KEY
  })

  it('returns a Resend instance when RESEND_API_KEY is set', async () => {
    process.env.RESEND_API_KEY = 'test-api-key'
    const { getResendClient } = await import('../../src/lib/resend')
    const client = getResendClient()
    expect(client).toBeDefined()
    expect(client).toHaveProperty('emails')
  })

  it('returns the same instance on repeated calls (singleton)', async () => {
    process.env.RESEND_API_KEY = 'test-api-key'
    const { getResendClient } = await import('../../src/lib/resend')
    const first = getResendClient()
    const second = getResendClient()
    expect(first).toBe(second)
  })
})
