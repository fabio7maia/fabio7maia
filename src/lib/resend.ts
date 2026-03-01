import { Resend } from 'resend'

// Lazy singleton — avoid instantiation at import time during build
let _resend: Resend | null = null

export function getResendClient(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY)
  }
  return _resend
}
