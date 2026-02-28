# spec.md — Technical Specification

## 1. Functional Description

### 1.1 Public Site

The public-facing site is a bilingual (PT + EN) personal landing page with the following pages:

**Homepage (`/[locale]`)**
- Hero section: name, role, animated tagline, CTAs
- Bento grid: 6 proof cards (enterprise scale, digital transformation, AI R&D, performance, DX, experience)
- Case studies preview: 2-3 featured case studies as rich cards
- About / professional narrative with animated metrics
- Contact section with functional form
- Footer with social links and navigation

**Case Study Detail (`/[locale]/cases/[slug]`)**
- Hero with client name, sector badge, cover image
- Challenge → Solution → Results narrative
- Tech stack tags
- Key metrics callout
- CTA to contact

**Blog Listing (`/[locale]/blog`)**
- Paginated post cards (10 per page)
- Filter by category and tag
- Each card: cover image, title, excerpt, date, reading time, tags

**Blog Post (`/[locale]/blog/[slug]`)**
- Full rich text article with styled typography
- Cover image, author, date, reading time
- Tags and category links
- Related posts (2-3)
- Share links

**Blog Category/Tag (`/[locale]/blog/category/[slug]`, `/[locale]/blog/tag/[slug]`)**
- Filtered listing of posts

**404 Page**
- Bilingual custom not-found page

### 1.2 Admin Panel (`/admin`)

Powered by Payload CMS 3.x embedded in the Next.js application:

- Full CRUD for all content collections
- Rich text editor for blog posts and case studies
- Media library with image optimization
- i18n content editing (field-level PT/EN)
- Contact submissions management (view, mark as read, archive)
- Site settings (globals) management
- Built-in authentication (email + password for admin users)

### 1.3 Cross-cutting Features

- **Command Palette (⌘K):** Search and navigate to any page, blog post, or case study
- **i18n:** Full bilingual support — routing (next-intl), UI strings, content (Payload i18n)
- **Analytics:** Umami self-hosted, privacy-first, cookie-free tracking
- **Contact Form:** Server Action → Payload submission + Resend email notification
- **SEO:** Dynamic metadata, OG images, hreflang, JSON-LD, sitemap, RSS

---

## 2. Chosen Stack

| Area | Technology | Version | Justification |
|------|-----------|---------|---------------|
| Framework | Next.js (App Router) | 15.x | SSG + SSR hybrid; Server Components; established expertise |
| CMS | Payload CMS | 3.x | Embedded in Next.js; TypeScript native; PostgreSQL; i18n built-in; admin panel included |
| Database | PostgreSQL | 16.x | Payload native support; robust; Railway managed |
| ORM | Drizzle | via Payload | Payload 3.x uses Drizzle internally for PostgreSQL adapter |
| Language | TypeScript | 5.x | Strict mode enabled |
| Styling | Tailwind CSS | 4.x | Utility-first; tree-shaking; design token support |
| Animations | Framer Motion | 11.x | Declarative React animations; scroll-triggered; gestures |
| i18n (routing) | next-intl | 4.x | App Router native; type-safe; middleware routing |
| Command Palette | cmdk | 1.x | Lightweight; composable; accessible |
| Email | Resend | SDK | Transactional email; generous free tier (100/day) |
| Analytics | Umami | 2.x | Self-hosted; privacy-first; PostgreSQL backend |
| Monitoring | Sentry | SDK | Error tracking; source maps; alerts |
| Testing (unit) | Vitest | 3.x | Fast; TypeScript native; compatible with Next.js |
| Testing (E2E) | Playwright | 1.x | Cross-browser; reliable; CI-friendly |
| Linting | ESLint | 9.x | Flat config; strict rules |
| Formatting | Prettier | 3.x | Consistent code style |
| Package Manager | pnpm | 9.x | Fast; disk efficient; workspace support |
| Containerization | Docker | — | Multi-stage build; docker-compose for local |
| CI/CD | GitHub Actions | — | Pipeline: lint → test → build → deploy |
| Deploy | Railway | — | App + PostgreSQL + Umami; auto-deploy on main |
| Commits | Conventional Commits | — | commitlint + husky; semantic versioning |
| Changelog | release-it | — | Automated changelog from conventional commits |

---

## 3. Data Model

### 3.1 Entity Relationship Diagram

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────┐
│    Pages     │     │   Case Studies   │     │  Blog Posts  │
├──────────────┤     ├──────────────────┤     ├─────────────┤
│ id           │     │ id               │     │ id          │
│ title (i18n) │     │ title (i18n)     │     │ title (i18n)│
│ slug         │     │ slug             │     │ slug        │
│ content      │     │ client           │     │ excerpt     │
│ blocks[]     │     │ sector           │     │ content     │
│ meta (SEO)   │     │ challenge (i18n) │     │ coverImage  │
│ status       │     │ solution (i18n)  │     │ author      │
│ createdAt    │     │ results (i18n)   │     │ category    │
│ updatedAt    │     │ metrics[]        │     │ tags[]      │
└──────────────┘     │ techStack[]      │     │ publishedAt │
                     │ coverImage       │     │ readingTime │
┌──────────────┐     │ featured         │     │ status      │
│   Globals    │     │ status           │     │ meta (SEO)  │
├──────────────┤     │ meta (SEO)       │     │ createdAt   │
│ siteTitle    │     │ createdAt        │     │ updatedAt   │
│ siteDesc     │     │ updatedAt        │     └──────┬──────┘
│ socialLinks  │     └──────────────────┘            │
│ navigation[] │                                     │
│ footer       │     ┌──────────────────┐     ┌──────▼──────┐
└──────────────┘     │   Submissions    │     │ Categories  │
                     ├──────────────────┤     ├─────────────┤
┌──────────────┐     │ id               │     │ id          │
│    Media     │     │ name             │     │ name (i18n) │
├──────────────┤     │ email            │     │ slug        │
│ id           │     │ subject          │     └─────────────┘
│ filename     │     │ message          │
│ alt (i18n)   │     │ locale           │     ┌─────────────┐
│ mimeType     │     │ status           │     │    Tags     │
│ width        │     │ createdAt        │     ├─────────────┤
│ height       │     └──────────────────┘     │ id          │
│ sizes{}      │                              │ name (i18n) │
│ url          │     ┌──────────────────┐     │ slug        │
│ createdAt    │     │   Admin Users    │     └─────────────┘
└──────────────┘     ├──────────────────┤
                     │ id               │
                     │ email            │
                     │ password (hash)  │
                     │ name             │
                     │ role             │
                     │ createdAt        │
                     └──────────────────┘
```

### 3.2 Collection Definitions (Payload)

#### Pages

```typescript
{
  slug: 'pages',
  admin: { useAsTitle: 'title' },
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { position: 'sidebar' } },
    {
      name: 'content',
      type: 'blocks',
      localized: true,
      blocks: [HeroBlock, BentoGridBlock, TextBlock, CaseStudiesPreviewBlock, ContactBlock, AboutBlock]
    },
    { name: 'meta', type: 'group', fields: [
      { name: 'title', type: 'text', localized: true },
      { name: 'description', type: 'textarea', localized: true },
      { name: 'image', type: 'upload', relationTo: 'media' }
    ]},
    { name: 'status', type: 'select', options: ['draft', 'published'], defaultValue: 'draft' }
  ]
}
```

#### Case Studies

```typescript
{
  slug: 'case-studies',
  admin: { useAsTitle: 'title' },
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'client', type: 'text', required: true },
    { name: 'sector', type: 'select', options: ['banking', 'digital-transformation', 'manufacturing', 'ai-research', 'other'] },
    { name: 'challenge', type: 'richText', localized: true },
    { name: 'solution', type: 'richText', localized: true },
    { name: 'results', type: 'richText', localized: true },
    { name: 'metrics', type: 'array', fields: [
      { name: 'label', type: 'text', localized: true },
      { name: 'value', type: 'text' },
      { name: 'suffix', type: 'text' }
    ]},
    { name: 'techStack', type: 'array', fields: [
      { name: 'name', type: 'text' }
    ]},
    { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'status', type: 'select', options: ['draft', 'published'], defaultValue: 'draft' },
    { name: 'meta', type: 'group', fields: [
      { name: 'title', type: 'text', localized: true },
      { name: 'description', type: 'textarea', localized: true },
      { name: 'image', type: 'upload', relationTo: 'media' }
    ]}
  ]
}
```

#### Blog Posts

```typescript
{
  slug: 'posts',
  admin: { useAsTitle: 'title' },
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'content', type: 'richText', required: true, localized: true },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    { name: 'author', type: 'text', defaultValue: 'Fábio' },
    { name: 'category', type: 'relationship', relationTo: 'categories' },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'publishedAt', type: 'date', required: true },
    { name: 'readingTime', type: 'number', admin: { readOnly: true, description: 'Auto-calculated on save' } },
    { name: 'status', type: 'select', options: ['draft', 'published'], defaultValue: 'draft' },
    { name: 'meta', type: 'group', fields: [
      { name: 'title', type: 'text', localized: true },
      { name: 'description', type: 'textarea', localized: true },
      { name: 'image', type: 'upload', relationTo: 'media' }
    ]}
  ],
  hooks: {
    beforeChange: [calculateReadingTime]
  }
}
```

#### Contact Submissions

```typescript
{
  slug: 'contact-submissions',
  admin: { useAsTitle: 'name' },
  access: { read: isAdmin, create: () => true, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'subject', type: 'text', required: true },
    { name: 'message', type: 'textarea', required: true },
    { name: 'locale', type: 'text' },
    { name: 'status', type: 'select', options: ['new', 'read', 'archived'], defaultValue: 'new' }
  ]
}
```

#### Categories & Tags

```typescript
// Categories
{
  slug: 'categories',
  admin: { useAsTitle: 'name' },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true }
  ]
}

// Tags
{
  slug: 'tags',
  admin: { useAsTitle: 'name' },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true }
  ]
}
```

---

## 4. API Contracts

Payload CMS 3.x auto-generates REST and GraphQL APIs for all collections. Below are the key endpoints the public site consumes.

### 4.1 REST API (auto-generated by Payload)

All endpoints prefixed with `/api`.

#### Pages

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/pages?where[slug][equals]={slug}&locale={locale}` | Get page by slug | Public |
| GET | `/api/pages?where[status][equals]=published&locale={locale}` | List published pages | Public |

**Response (single page):**
```json
{
  "docs": [{
    "id": "string",
    "title": "string",
    "slug": "string",
    "content": [{ "blockType": "hero", "fields": {} }],
    "meta": { "title": "string", "description": "string", "image": {} },
    "status": "published",
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }],
  "totalDocs": 1,
  "limit": 10,
  "page": 1
}
```

#### Case Studies

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/case-studies?where[status][equals]=published&locale={locale}&sort=-createdAt` | List published case studies | Public |
| GET | `/api/case-studies?where[slug][equals]={slug}&locale={locale}` | Get case study by slug | Public |
| GET | `/api/case-studies?where[featured][equals]=true&locale={locale}&limit=3` | Get featured case studies | Public |

**Response (single case study):**
```json
{
  "docs": [{
    "id": "string",
    "title": "string",
    "slug": "string",
    "client": "string",
    "sector": "banking",
    "challenge": "<richtext>",
    "solution": "<richtext>",
    "results": "<richtext>",
    "metrics": [{ "label": "Team size", "value": "50", "suffix": "people" }],
    "techStack": [{ "name": "React Native" }],
    "coverImage": { "url": "string", "alt": "string", "sizes": {} },
    "featured": true,
    "status": "published",
    "meta": {}
  }]
}
```

#### Blog Posts

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/posts?where[status][equals]=published&locale={locale}&sort=-publishedAt&limit=10&page={page}` | List published posts (paginated) | Public |
| GET | `/api/posts?where[slug][equals]={slug}&locale={locale}` | Get post by slug | Public |
| GET | `/api/posts?where[category][equals]={categoryId}&where[status][equals]=published&locale={locale}` | Posts by category | Public |
| GET | `/api/posts?where[tags][in]={tagId}&where[status][equals]=published&locale={locale}` | Posts by tag | Public |

#### Categories & Tags

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/categories?locale={locale}` | List all categories | Public |
| GET | `/api/tags?locale={locale}` | List all tags | Public |

#### Contact Submissions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/contact-submissions` | Create new submission | Public (rate limited) |

**Request body:**
```json
{
  "name": "string (required, max 100)",
  "email": "string (required, valid email)",
  "subject": "string (required, max 200)",
  "message": "string (required, max 2000)",
  "locale": "string (pt|en)"
}
```

**Response (201):**
```json
{
  "doc": { "id": "string", "name": "string", "createdAt": "ISO8601" },
  "message": "Submission received successfully"
}
```

#### Globals

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/globals/site-settings?locale={locale}` | Get site settings | Public |

#### Media

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/media/{id}` | Get media by ID | Public |

### 4.2 Server Actions (Next.js)

For the contact form, we use a Next.js Server Action instead of hitting the REST API directly from the client. This allows server-side validation, rate limiting, and Resend integration in a single flow.

```typescript
// app/[locale]/actions/contact.ts
'use server'

interface ContactFormData {
  name: string        // required, 2-100 chars
  email: string       // required, valid email
  subject: string     // required, 5-200 chars
  message: string     // required, 10-2000 chars
  locale: 'pt' | 'en'
}

interface ContactResponse {
  success: boolean
  message: string
  errors?: Record<string, string>
}

export async function submitContactForm(data: ContactFormData): Promise<ContactResponse>
```

**Flow:**
1. Validate input (zod schema)
2. Rate limit check (IP-based, 5 submissions/hour)
3. Create submission in Payload collection
4. Send notification email via Resend
5. Return success/error response

### 4.3 Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Returns 200 with status payload |

**Response:**
```json
{
  "status": "ok",
  "timestamp": "ISO8601",
  "version": "string",
  "database": "connected"
}
```

---

## 5. Accessibility Requirements

### Standard

WCAG 2.1 Level AA compliance.

### Specific Requirements

- **Color contrast:** Minimum 4.5:1 for normal text, 3:1 for large text
- **Keyboard navigation:** All interactive elements reachable via Tab; logical tab order; visible focus indicators; skip-to-content link
- **ARIA:** Correct roles and labels on custom components (command palette, bento grid, mobile menu); `aria-live` regions for dynamic content (form feedback, search results)
- **Images:** All images have meaningful `alt` text (from Payload media field); decorative images use `alt=""`
- **Forms:** All inputs have associated `<label>` elements; error messages linked via `aria-describedby`; inline validation feedback
- **Motion:** Respect `prefers-reduced-motion` — disable or reduce all Framer Motion animations when enabled
- **Language:** `lang` attribute on `<html>` matches current locale; content language changes marked with `lang` attribute
- **Semantic HTML:** Proper heading hierarchy (single `h1` per page); landmark regions (`nav`, `main`, `footer`); lists for navigation items
- **Screen reader:** Tested with VoiceOver (macOS) at minimum; page titles descriptive; link text meaningful (no "click here")

### Testing

- **Automated:** axe-core via @axe-core/playwright in E2E tests
- **Manual:** Keyboard-only navigation test; screen reader walkthrough
- **Lighthouse:** Accessibility score ≥ 90 on all public pages

---

## 6. Security Requirements

### Headers

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://*.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://*.umami.is; frame-ancestors 'none'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### Input Validation

- Server-side validation on all form inputs using Zod schemas
- HTML sanitization on rich text content (Payload handles this)
- Max lengths enforced: name (100), email (254), subject (200), message (2000)

### Rate Limiting

- Contact form: 5 submissions per IP per hour
- Payload admin login: 5 attempts per IP per 15 minutes (Payload built-in)

### Authentication

- Payload admin: built-in email/password auth with Argon2 password hashing
- No public user authentication required
- Admin sessions: httpOnly + secure cookies; configurable expiry (default 2 hours)

### Data Protection

- No personal data stored beyond contact submissions (name, email, message)
- Umami analytics is cookie-free and privacy-first (GDPR compliant without consent banner)
- Contact submissions accessible only to admin users
- No sensitive data in repository (env vars via Railway)

### OWASP Top 10 Coverage

| Risk | Mitigation |
|------|-----------|
| Injection | Parameterized queries (Drizzle ORM); input validation (Zod) |
| Broken Auth | Payload built-in auth; Argon2 hashing; rate limiting |
| Sensitive Data Exposure | HTTPS only; secure headers; env vars not committed |
| XXE | No XML processing |
| Broken Access Control | Payload access control per collection; admin-only routes |
| Security Misconfiguration | Security headers; minimal Docker image; no default credentials |
| XSS | React auto-escaping; CSP headers; sanitized rich text |
| Insecure Deserialization | No custom deserialization |
| Vulnerable Components | Dependabot enabled; regular dependency updates |
| Insufficient Logging | Sentry for errors; structured logging; access logs |

---

## 7. Authentication Strategy

### Approach: Payload CMS Built-in Auth

Since the only authenticated area is the Payload admin panel, we use Payload's built-in authentication system. This avoids introducing Clerk or Auth.js for a single-user admin scenario.

### Details

- **Method:** Email + password (session-based)
- **Password storage:** Argon2 hashing (Payload default)
- **Session:** httpOnly + secure cookie
- **Session duration:** 2 hours (configurable)
- **Brute-force protection:** Payload built-in max login attempts
- **Users:** Single admin user (Fábio); additional users can be added via admin panel
- **Recovery:** Password reset via email (Resend integration)

### Why Not Clerk/Auth.js

No public-facing authentication is needed. Adding Clerk or Auth.js would introduce unnecessary complexity, cost, and an external dependency for a single admin user. Payload's auth is battle-tested, Argon2-based, and fully sufficient.

---

## 8. Testing Strategy

### Unit Tests (Vitest)

**Target:** ≥ 80% coverage on business logic and utilities.

**What to test:**
- i18n helper functions (locale detection, URL generation, message resolution)
- Form validation schemas (Zod schemas for contact form)
- Data transformation utilities (reading time calculation, slug generation, date formatting)
- SEO metadata generation functions
- Component utility functions

**Configuration:**
```typescript
// vitest.config.ts
{
  test: {
    environment: 'jsdom',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
      include: ['src/lib/**', 'src/utils/**', 'src/hooks/**']
    }
  }
}
```

### E2E Tests (Playwright)

**Target:** All critical user flows covered.

**Test suites:**

| Suite | Flows |
|-------|-------|
| Homepage | Page loads in PT and EN; all sections visible; CTAs work; animations trigger |
| Navigation | Header links navigate correctly; locale switcher changes language; mobile menu works |
| Case Studies | Listing page loads; click navigates to detail; detail renders all sections; back navigation works |
| Blog | Listing page loads with posts; pagination works; category/tag filters work; post detail renders; related posts display |
| Contact Form | Valid submission succeeds; validation errors display; rate limit message shows (if applicable) |
| Command Palette | Opens with ⌘K; search returns results; keyboard navigation works; Enter navigates; Esc closes |
| 404 | Invalid URL shows 404 page in correct locale |
| Accessibility | axe-core scan passes on all pages |
| SEO | Meta tags present; OG tags correct; hreflang alternates valid |

**Configuration:**
```typescript
// playwright.config.ts
{
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile', use: { ...devices['iPhone 14'] } }
  ],
  webServer: {
    command: 'pnpm build && pnpm start',
    port: 3000,
    reuseExistingServer: !process.env.CI
  }
}
```

### CI Integration

All tests run in GitHub Actions pipeline. Merge to `main` blocked if any test fails.

```
install → lint → type-check → unit tests → build → e2e tests → deploy
```

---

## 9. Deployment & Infrastructure Strategy

### Railway Services

| Service | Type | Description |
|---------|------|-------------|
| **web** | Web | Next.js 15 + Payload CMS (single container) |
| **db** | PostgreSQL | Managed PostgreSQL 16 instance |
| **umami** | Web | Umami analytics (Docker image: `ghcr.io/umami-software/umami`) |

### Environments

| Environment | Trigger | URL | Database |
|------------|---------|-----|----------|
| **development** | Local | `localhost:3000` | Local PostgreSQL (docker-compose) |
| **staging** | PR to `main` | Railway preview URL | Railway PostgreSQL (staging) |
| **production** | Merge to `main` | Custom domain | Railway PostgreSQL (production) |

### Docker Configuration

```dockerfile
# Multi-stage Dockerfile
FROM node:20-alpine AS base
# Install pnpm
RUN corepack enable && corepack prepare pnpm@9 --activate

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml (local development)
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/landing
    depends_on: [db]
    volumes:
      - .:/app
      - /app/node_modules

  db:
    image: postgres:16-alpine
    ports: ["5432:5432"]
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: landing
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

### Health Check

```
GET /api/health → 200 { status: "ok", database: "connected" }
```

Railway health check configured to poll this endpoint.

### Railway Configuration

- **Build command:** `pnpm build`
- **Start command:** `node .next/standalone/server.js`
- **Health check path:** `/api/health`
- **Auto-deploy:** enabled on `main` branch
- **PR previews:** enabled for staging

---

## 10. Environment Variables

### Required

| Variable | Description | Example | Where |
|----------|-------------|---------|-------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` | Railway (auto-injected) |
| `PAYLOAD_SECRET` | Payload CMS encryption secret | `random-64-char-string` | Railway |
| `NEXT_PUBLIC_SITE_URL` | Public site URL | `https://fabio.dev` | Railway |
| `RESEND_API_KEY` | Resend transactional email API key | `re_xxxxxxxxxx` | Railway |
| `RESEND_FROM_EMAIL` | Sender email address | `hello@fabio.dev` | Railway |
| `NOTIFICATION_EMAIL` | Email to receive contact notifications | `fabio@email.com` | Railway |

### Optional

| Variable | Description | Default | Where |
|----------|-------------|---------|-------|
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Umami website tracking ID | — | Railway |
| `NEXT_PUBLIC_UMAMI_URL` | Umami instance URL | — | Railway |
| `SENTRY_DSN` | Sentry error tracking DSN | — | Railway |
| `SENTRY_AUTH_TOKEN` | Sentry auth token for source maps | — | GitHub Actions |
| `PAYLOAD_PUBLIC_DRAFT_SECRET` | Preview mode secret for draft content | — | Railway |
| `REVALIDATION_KEY` | Secret for on-demand ISR revalidation | — | Railway |

### Local Development (.env.local)

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/landing
PAYLOAD_SECRET=dev-secret-change-in-production-min-64-chars-xxxxxxxxxxxxxxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=re_dev_xxxxxxxxxx
RESEND_FROM_EMAIL=onboarding@resend.dev
NOTIFICATION_EMAIL=dev@localhost
```

---

## 11. Project Structure

```
fabio-landing/
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions pipeline
├── public/
│   ├── fonts/                      # Self-hosted fonts (subset)
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── (frontend)/
│   │   │   └── [locale]/
│   │   │       ├── layout.tsx      # Public layout (header + footer)
│   │   │       ├── page.tsx        # Homepage
│   │   │       ├── blog/
│   │   │       │   ├── page.tsx    # Blog listing
│   │   │       │   ├── [slug]/
│   │   │       │   │   └── page.tsx # Blog post detail
│   │   │       │   ├── category/
│   │   │       │   │   └── [slug]/page.tsx
│   │   │       │   └── tag/
│   │   │       │       └── [slug]/page.tsx
│   │   │       ├── cases/
│   │   │       │   ├── page.tsx    # Case studies (optional listing)
│   │   │       │   └── [slug]/
│   │   │       │       └── page.tsx # Case study detail
│   │   │       ├── not-found.tsx
│   │   │       └── actions/
│   │   │           └── contact.ts  # Server Action
│   │   ├── (payload)/
│   │   │   └── admin/
│   │   │       └── [[...segments]]/
│   │   │           └── page.tsx    # Payload admin catch-all
│   │   ├── api/
│   │   │   ├── health/route.ts     # Health check
│   │   │   └── [...payload]/route.ts # Payload REST API catch-all
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css             # Tailwind base + custom properties
│   ├── collections/
│   │   ├── Pages.ts
│   │   ├── CaseStudies.ts
│   │   ├── Posts.ts
│   │   ├── Categories.ts
│   │   ├── Tags.ts
│   │   ├── ContactSubmissions.ts
│   │   ├── Media.ts
│   │   └── Users.ts
│   ├── globals/
│   │   └── SiteSettings.ts
│   ├── blocks/
│   │   ├── Hero.ts
│   │   ├── BentoGrid.ts
│   │   ├── TextBlock.ts
│   │   ├── CaseStudiesPreview.ts
│   │   ├── Contact.ts
│   │   └── About.ts
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── MobileMenu.tsx
│   │   │   └── LocaleSwitcher.tsx
│   │   ├── sections/
│   │   │   ├── HeroSection.tsx
│   │   │   ├── BentoGrid.tsx
│   │   │   ├── CaseStudiesSection.tsx
│   │   │   ├── AboutSection.tsx
│   │   │   └── ContactSection.tsx
│   │   ├── blog/
│   │   │   ├── PostCard.tsx
│   │   │   ├── PostContent.tsx
│   │   │   ├── RelatedPosts.tsx
│   │   │   └── Pagination.tsx
│   │   ├── ui/
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Skeleton.tsx
│   │   └── motion/
│   │       ├── FadeIn.tsx
│   │       ├── ScrollReveal.tsx
│   │       └── CountUp.tsx
│   ├── lib/
│   │   ├── payload.ts              # Payload client initialization
│   │   ├── resend.ts               # Resend email client
│   │   └── utils.ts                # General utilities
│   ├── hooks/
│   │   ├── useCommandPalette.ts
│   │   └── useReducedMotion.ts
│   ├── i18n/
│   │   ├── config.ts               # Supported locales, default locale
│   │   ├── request.ts              # next-intl request config
│   │   └── messages/
│   │       ├── pt.json             # Portuguese UI strings
│   │       └── en.json             # English UI strings
│   └── payload.config.ts           # Payload CMS configuration
├── tests/
│   ├── unit/
│   │   ├── utils.test.ts
│   │   ├── validation.test.ts
│   │   ├── i18n.test.ts
│   │   └── seo.test.ts
│   └── e2e/
│       ├── homepage.spec.ts
│       ├── navigation.spec.ts
│       ├── blog.spec.ts
│       ├── case-studies.spec.ts
│       ├── contact.spec.ts
│       ├── command-palette.spec.ts
│       ├── accessibility.spec.ts
│       └── seo.spec.ts
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── commitlint.config.js
├── docker-compose.yml
├── Dockerfile
├── next.config.ts
├── package.json
├── playwright.config.ts
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── README.md
```
