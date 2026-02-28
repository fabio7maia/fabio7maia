'use client'

import { useActionState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import type { ContactResponse } from '../../app/(frontend)/[locale]/actions/contact'

type Props = {
  title?: string
  subtitle?: string
  onSubmit: (_: ContactResponse | null, formData: FormData) => Promise<ContactResponse>
}

const initialState: ContactResponse | null = null

export function ContactSection({ title, subtitle, onSubmit }: Props) {
  const t = useTranslations('contact')
  const locale = useLocale()
  const [state, formAction, isPending] = useActionState(onSubmit, initialState)

  return (
    <section
      className="px-4 sm:px-6 lg:px-8 py-24 max-w-2xl mx-auto"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="text-center mb-12">
        {title && (
          <h2
            id="contact-heading"
            className="text-3xl sm:text-4xl font-bold text-[var(--color-foreground)] mb-4"
          >
            {title}
          </h2>
        )}
        {subtitle && <p className="text-[var(--color-muted-foreground)] text-lg">{subtitle}</p>}
      </div>

      {/* Success state */}
      {state?.success && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-8 p-4 rounded-lg bg-[var(--color-success)]/10 border border-[var(--color-success)] text-[var(--color-success)] text-center"
        >
          {state.message}
        </div>
      )}

      {/* Error state (non-field) */}
      {state && !state.success && !state.errors && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-8 p-4 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)] text-[var(--color-error)] text-center"
        >
          {state.message}
        </div>
      )}

      <form action={formAction} noValidate>
        <input type="hidden" name="locale" value={locale} />

        <div className="flex flex-col gap-6">
          {/* Name */}
          <div>
            <label
              htmlFor="contact-name"
              className="block text-sm font-medium text-[var(--color-foreground)] mb-2"
            >
              {t('name')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              aria-required="true"
              aria-describedby={state?.errors?.name ? 'name-error' : undefined}
              className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
            {state?.errors?.name && (
              <p id="name-error" role="alert" className="mt-1 text-sm text-[var(--color-error)]">
                {state.errors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="contact-email"
              className="block text-sm font-medium text-[var(--color-foreground)] mb-2"
            >
              {t('email')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              aria-required="true"
              aria-describedby={state?.errors?.email ? 'email-error' : undefined}
              className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
            {state?.errors?.email && (
              <p id="email-error" role="alert" className="mt-1 text-sm text-[var(--color-error)]">
                {state.errors.email}
              </p>
            )}
          </div>

          {/* Subject */}
          <div>
            <label
              htmlFor="contact-subject"
              className="block text-sm font-medium text-[var(--color-foreground)] mb-2"
            >
              {t('subject')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              required
              aria-required="true"
              aria-describedby={state?.errors?.subject ? 'subject-error' : undefined}
              className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
            {state?.errors?.subject && (
              <p id="subject-error" role="alert" className="mt-1 text-sm text-[var(--color-error)]">
                {state.errors.subject}
              </p>
            )}
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="contact-message"
              className="block text-sm font-medium text-[var(--color-foreground)] mb-2"
            >
              {t('message')} <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              aria-required="true"
              aria-describedby={state?.errors?.message ? 'message-error' : undefined}
              className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:border-[var(--color-primary)] transition-colors resize-y"
            />
            {state?.errors?.message && (
              <p id="message-error" role="alert" className="mt-1 text-sm text-[var(--color-error)]">
                {state.errors.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            aria-disabled={isPending}
            className="w-full py-4 rounded-lg bg-[var(--color-primary)] text-[var(--color-primary-foreground)] font-semibold text-base hover:bg-[var(--color-primary-hover)] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isPending ? '...' : t('submit')}
          </button>
        </div>
      </form>
    </section>
  )
}
