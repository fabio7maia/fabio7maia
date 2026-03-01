import { withPayload } from '@payloadcms/next/withPayload'
import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from 'next'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

// Build CSP — allows Umami origin when NEXT_PUBLIC_UMAMI_URL is configured
function buildCsp(): string {
  const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_URL ?? ''
  let umamiOrigin = ''
  if (umamiUrl) {
    try {
      umamiOrigin = new URL(umamiUrl).origin
    } catch {
      /* ignore invalid URL */
    }
  }

  const directives: Record<string, string> = {
    'default-src': "'self'",
    // next.js hydration + JSON-LD inline scripts + cmdk/framer-motion require unsafe-inline/eval
    'script-src': `'self' 'unsafe-eval' 'unsafe-inline'${umamiOrigin ? ` ${umamiOrigin}` : ''}`,
    'style-src': "'self' 'unsafe-inline'",
    'img-src': "'self' data: blob: https:",
    'font-src': "'self' data: https://fonts.gstatic.com",
    'connect-src': `'self'${umamiOrigin ? ` ${umamiOrigin}` : ''} ws://localhost:* wss:`,
    'media-src': "'self'",
    'frame-src': "'none'",
    'frame-ancestors': "'none'",
    'object-src': "'none'",
    'base-uri': "'self'",
    'form-action': "'self'",
    'upgrade-insecure-requests': '',
  }

  return Object.entries(directives)
    .map(([k, v]) => (v ? `${k} ${v}` : k))
    .join('; ')
}

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', process.env.NEXT_PUBLIC_SITE_URL ?? ''].filter(Boolean),
    },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'Content-Security-Policy', value: buildCsp() },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default withPayload(withNextIntl(nextConfig))
