import Script from 'next/script'

/**
 * Umami privacy-first analytics script.
 * Requires NEXT_PUBLIC_UMAMI_WEBSITE_ID and NEXT_PUBLIC_UMAMI_URL env vars.
 * No cookies, GDPR-friendly.
 */
export function UmamiScript() {
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
  const scriptUrl = process.env.NEXT_PUBLIC_UMAMI_URL

  if (!websiteId || !scriptUrl) return null

  return (
    <Script
      src={scriptUrl}
      data-website-id={websiteId}
      strategy="afterInteractive"
      data-auto-track="true"
    />
  )
}
