'use server'

import { z } from 'zod'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getResendClient } from '../../../../lib/resend'

// ─── Rate limiting (IP-based, in-memory, 5 req/hour) ────────────────────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 5
const WINDOW_MS = 60 * 60 * 1000 // 1 hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return true
  }

  if (entry.count >= RATE_LIMIT) return false

  entry.count++
  return true
}

// ─── Validation schema ────────────────────────────────────────────────────────
const contactSchema = z.object({
  name: z.string().min(2, 'Name too short').max(100, 'Name too long'),
  email: z.string().email('Invalid email address').max(254),
  subject: z.string().min(5, 'Subject too short').max(200, 'Subject too long'),
  message: z.string().min(10, 'Message too short').max(2000, 'Message too long'),
  locale: z.enum(['pt', 'en']),
})

export interface ContactResponse {
  success: boolean
  message: string
  errors?: Record<string, string>
}

// ─── Server Action (useActionState-compatible signature) ──────────────────────
export async function submitContactForm(
  _prevState: ContactResponse | null,
  formData: FormData,
): Promise<ContactResponse> {
  // 1. Extract & validate from FormData
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message'),
    locale: formData.get('locale'),
  }

  const parsed = contactSchema.safeParse(raw)
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as string
      errors[field] = issue.message
    }
    return { success: false, message: 'Validation failed', errors }
  }

  // 2. Rate limit
  const heads = await headers()
  const ip =
    heads.get('x-forwarded-for')?.split(',')[0]?.trim() ?? heads.get('x-real-ip') ?? 'unknown'

  if (!checkRateLimit(ip)) {
    const locale = parsed.data.locale
    return {
      success: false,
      message:
        locale === 'pt'
          ? 'Demasiados pedidos. Tente novamente mais tarde.'
          : 'Too many requests. Please try again later.',
    }
  }

  const { name, email, subject, message, locale } = parsed.data

  try {
    // 3. Save to Payload
    const payload = await getPayload({ config: Promise.resolve(config) })
    await payload.create({
      collection: 'contact-submissions',
      data: { name, email, subject, message, locale, status: 'new' },
    })

    // 4. Send notification email (non-blocking — fire-and-forget)
    const notificationEmail = process.env.NOTIFICATION_EMAIL
    const fromEmail = process.env.RESEND_FROM_EMAIL ?? 'noreply@example.com'

    if (notificationEmail && process.env.RESEND_API_KEY) {
      const resend = getResendClient()
      void resend.emails.send({
        from: fromEmail,
        to: notificationEmail,
        subject: `[Contact] ${subject} — from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      })
    }

    return {
      success: true,
      message: locale === 'pt' ? 'Mensagem enviada com sucesso!' : 'Message sent successfully!',
    }
  } catch (error) {
    console.error('[contact-action] Error:', error)
    return {
      success: false,
      message:
        locale === 'pt'
          ? 'Ocorreu um erro. Tente novamente.'
          : 'An error occurred. Please try again.',
    }
  }
}
