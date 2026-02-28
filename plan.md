# plan.md — Fábio Personal Landing Page

## 1. Product Overview

A premium personal landing page that functions as a professional narrative platform — not a CV, but a proof-of-work showcase. It communicates enterprise delivery at scale (Millennium BCP), cross-sector digital transformation capability, and applied AI R&D, backed by real case studies with measurable outcomes.

The platform includes a CMS-powered admin for content management (case studies, blog posts, page content), bilingual support (PT + EN), a technical blog, contact form, and privacy-first analytics — all wrapped in a modern SaaS-grade design with micro-interactions and a command palette.

### Target Audience

- Potential clients / enterprises evaluating consulting or delivery partnerships
- Technical peers and community
- Recruiters at senior/leadership level
- Anyone arriving via LinkedIn, referral, or search

### Success Metrics

- Lighthouse ≥ 90 (Performance + Accessibility) on all public pages
- TTFB < 200ms on cached pages
- Full i18n coverage (PT + EN) across all content
- Admin panel fully functional for content CRUD
- Contact form operational with email delivery

---

## 2. MVP Definition

### In Scope (MVP)

- Landing page with hero, bento grid, case studies, about section, contact
- Payload CMS admin panel for all dynamic content
- Bilingual support (PT + EN) — routing + content
- Blog with tag/category system
- Contact form with email notifications (Resend)
- Command palette (⌘K) for navigation
- Micro-interactions and scroll animations (Framer Motion)
- Umami analytics (self-hosted)
- Docker + docker-compose local dev
- CI/CD with GitHub Actions
- Railway deploy (app + PostgreSQL + Umami)

### Out of Scope (MVP)

- Newsletter / email marketing integration
- Comments system on blog posts
- Search indexing (Algolia, Meilisearch)
- A/B testing
- RSS feed
- Dark/light theme toggle (will ship with one carefully designed theme)
- Social auth for visitors
- Multi-author support
- E-commerce / paid content
- PWA / offline support

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Railway                           │
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │         Next.js 15 (App Router)             │    │
│  │                                             │    │
│  │  ┌──────────┐  ┌────────────────────────┐   │    │
│  │  │  Public   │  │   Payload CMS 3.x      │   │    │
│  │  │  Site     │  │   (embedded)           │   │    │
│  │  │          │  │                        │   │    │
│  │  │  /[locale]│  │  /admin               │   │    │
│  │  │  /pt     │  │  - Collections CRUD    │   │    │
│  │  │  /en     │  │  - Media management    │   │    │
│  │  │          │  │  - i18n content        │   │    │
│  │  │  Pages:  │  │  - Built-in auth       │   │    │
│  │  │  - Home  │  │                        │   │    │
│  │  │  - Blog  │  │  REST + GraphQL APIs   │   │    │
│  │  │  - Post  │  │  (auto-generated)      │   │    │
│  │  │  - Case  │  │                        │   │    │
│  │  └──────────┘  └────────────────────────┘   │    │
│  │                                             │    │
│  │  Server Actions: contact form + revalidation│    │
│  └──────────────┬──────────────────────────────┘    │
│                 │                                    │
│  ┌──────────────▼──────────────┐  ┌──────────────┐  │
│  │    PostgreSQL               │  │   Umami       │  │
│  │    - Payload data           │  │   (analytics) │  │
│  │    - Blog posts             │  │   self-hosted │  │
│  │    - Case studies           │◄─┤              │  │
│  │    - Contact submissions    │  │              │  │
│  │    - Media metadata         │  └──────────────┘  │
│  └─────────────────────────────┘                    │
│                                                     │
└─────────────────────────────────────────────────────┘

External:
  - Resend (transactional email)
  - GitHub Actions (CI/CD)
  - GitHub (source + container registry)
```

---

## 4. Milestones

### Milestone 0 — Project Scaffolding & Infrastructure

**Goal:** Fully working local dev environment, CI/CD pipeline, and Railway staging deploy with an empty Next.js + Payload app.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 0.1 | **Repository setup** | Initialize monorepo with pnpm workspaces, configure TypeScript strict, ESLint, Prettier, Conventional Commits (commitlint + husky) | Repo created; `pnpm install` works; lint + format scripts pass; commit hooks enforce conventional commits | PR merged to `main` with passing CI | None | S |
| 0.2 | **Next.js 15 + Payload CMS bootstrap** | Scaffold Next.js 15 App Router with Payload CMS 3.x embedded; configure Payload with PostgreSQL adapter (Drizzle); verify `/admin` loads locally | Next.js dev server runs; Payload admin accessible at `/admin`; can create test content; DB migrations run cleanly | Local dev fully functional with Payload admin | 0.1 | M |
| 0.3 | **Docker + docker-compose** | Create `Dockerfile` (multi-stage: deps → build → production) and `docker-compose.yml` (app + PostgreSQL); ensure parity with local dev | `docker-compose up` starts app + DB; admin accessible; hot reload works in dev mode; production build runs cleanly | Documented in README | 0.2 | M |
| 0.4 | **CI/CD pipeline** | GitHub Actions workflow: install → lint → type-check → unit tests → build → deploy to Railway | Pipeline runs on PR and push to `main`; failures block merge; Railway auto-deploy on `main` merge | Green pipeline on `main` | 0.3 | M |
| 0.5 | **Railway staging deploy** | Configure Railway project: web service (Next.js + Payload) + PostgreSQL; environment variables; health check endpoint | App accessible on Railway URL; `/admin` works; `/health` returns 200; DB connected | 0.4 | S |
| 0.6 | **Tailwind CSS v4 + base design tokens** | Install Tailwind v4; define design tokens (colors, typography scale, spacing, breakpoints); create base global styles | Tailwind classes work in components; design tokens documented; responsive breakpoints verified | Token system usable by all components | 0.2 | S |

---

### Milestone 1 — Content Model & CMS Configuration

**Goal:** Full Payload CMS configuration with all collections, i18n content support, media management, and seed data.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 1.1 | **Payload collections: Pages** | Create `pages` collection with fields: title, slug, meta (SEO), content blocks (hero, text, bento grid items), all with i18n (PT + EN) | Admin can create/edit pages in PT and EN; slug auto-generated; SEO fields populated; content blocks render in API | Collection functional with seed data for homepage | 0.2 | M |
| 1.2 | **Payload collections: Case Studies** | Create `case-studies` collection: title, slug, client, sector, challenge, solution, results (metrics), tech stack tags, cover image, status (draft/published), i18n | Admin can CRUD case studies in both languages; filtering by sector/tag works in API | At least 2 seed case studies (Millennium + Serralharia) | 0.2 | M |
| 1.3 | **Payload collections: Blog Posts** | Create `posts` collection: title, slug, excerpt, rich text body, author, category, tags, cover image, published date, status, reading time (auto-calculated), i18n | Admin can write and publish posts in PT and EN; rich text editor functional; categories and tags filterable | Collection ready with 1 seed post | 0.2 | M |
| 1.4 | **Payload collections: Contact Submissions** | Create `contact-submissions` collection: name, email, subject, message, locale, created timestamp, status (new/read/archived) | Submissions appear in admin; status can be updated; list view sortable by date/status | Collection ready (empty, will be filled by form) | 0.2 | S |
| 1.5 | **Payload: Media & Upload config** | Configure media collection with image optimization (sharp), upload limits, accepted formats (webp, jpg, png, svg), thumbnail generation | Images upload via admin; thumbnails auto-generated; optimized versions served; alt text field present (i18n) | Media management functional in admin | 0.2 | S |
| 1.6 | **Payload: Admin UI customization** | Custom admin branding (logo, colors), dashboard with quick stats (posts count, recent submissions), admin access control | Admin panel looks branded; dashboard shows relevant stats; only authenticated admin users can access | All collections exist | 1.1–1.5 | S |
| 1.7 | **Payload: Globals (site settings)** | Create globals: site title, description, social links (LinkedIn, GitHub, email), navigation items, footer content — all i18n | Site settings editable from admin; API returns globals correctly per locale | Globals created with initial data | 0.2 | S |

---

### Milestone 2 — i18n Routing & Base Layout

**Goal:** Full bilingual routing, locale switching, base layout with navigation, footer, and SEO foundations.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 2.1 | **next-intl setup** | Install and configure next-intl: middleware for locale detection/routing, message files (PT + EN) for UI strings, type-safe translations | `/pt` and `/en` routes work; browser locale detection redirects correctly; all UI strings translatable | i18n routing functional | 0.2 | M |
| 2.2 | **Base layout (header + footer)** | Create root layout with responsive header (logo, nav links, locale switcher, ⌘K trigger) and footer (social links, copyright, nav) | Layout renders on all pages; responsive (mobile hamburger menu); locale switcher changes language; footer links from Payload globals | Accessible (keyboard nav, ARIA) | 2.1, 1.7 | M |
| 2.3 | **SEO foundations** | Dynamic metadata per page/post/case study (title, description, OG image, canonical URL, hreflang tags for i18n, structured data/JSON-LD for person + blog) | Each page has correct meta tags; OG preview works; hreflang alternates correct; JSON-LD validates | Metadata renders correctly in view-source | 2.1 | M |
| 2.4 | **404 and error pages** | Custom 404 (not-found) and error boundary pages, bilingual, with navigation back to home | 404 shows for invalid routes in both locales; error boundary catches runtime errors gracefully | Pages styled and functional | 2.1 | S |

---

### Milestone 3 — Landing Page Sections (Design + Build)

**Goal:** All landing page sections built, styled, animated, and consuming content from Payload CMS.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 3.1 | **Hero section** | Full-viewport hero with name, role/tagline, animated headline, CTAs (contact + case studies), subtle background animation or gradient | Hero renders with CMS content; CTAs scroll/navigate correctly; animation smooth at 60fps; responsive (mobile/tablet/desktop) | Lighthouse Performance ≥ 90 with hero | 1.1, 0.6 | M |
| 3.2 | **Bento grid — proof cards** | Responsive bento grid (CSS Grid) with cards: enterprise scale (50 people, Millennium), digital transformation, AI R&D, performance metrics, DX/tooling, years of experience | Grid renders with data from CMS; hover effects reveal "proof" details (Framer Motion); responsive reflow for mobile; cards are accessible (focusable, readable by SR) | All 6 cards functional with real content | 1.1, 0.6 | L |
| 3.3 | **Case studies section** | Section listing case studies as rich cards (cover image, title, sector badge, short description); click opens detail page; data from Payload | Cards render from CMS; links to `/[locale]/cases/[slug]` work; images optimized (Next.js Image); responsive | At least 2 case studies rendering | 1.2 | M |
| 3.4 | **Case study detail page** | Dynamic route `/[locale]/cases/[slug]` with: hero (client + sector), challenge/solution/results narrative, tech stack tags, metrics callout, CTA to contact | Page renders for each case study slug; content pulls from Payload; SEO metadata correct; i18n works (PT + EN versions) | All case studies have functional detail pages | 1.2, 2.1 | M |
| 3.5 | **About / professional narrative** | Section with professional bio, approach description, key numbers (years experience, projects delivered, team size managed); subtle scroll-triggered animations | Content from CMS; numbers animate on scroll (count-up); responsive; accessible | Framer Motion animations performant | 1.1 | M |
| 3.6 | **Contact section + form** | Section with contact form (name, email, subject, message) + social links; form submits via Server Action → Payload collection + Resend email | Form validates (client + server); submission saved in Payload; email sent via Resend; success/error feedback shown; rate limited (basic) | Form functional end-to-end in staging | 1.4, 2.1 | M |
| 3.7 | **Micro-interactions & polish** | Scroll-triggered section reveals, smooth page transitions, hover states on all interactive elements, loading states, skeleton screens for dynamic content | All sections animate on scroll entry; hover effects on cards/links; no layout shift (CLS < 0.1); animations respect `prefers-reduced-motion` | Motion audit passed | 3.1–3.6 | M |

---

### Milestone 4 — Blog

**Goal:** Fully functional bilingual blog with listing, detail pages, categories, tags, and SEO.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 4.1 | **Blog listing page** | `/[locale]/blog` with paginated post cards (cover, title, excerpt, date, reading time, tags); filter by category/tag | Posts render from Payload; pagination works; filter by category/tag updates list; responsive cards; SEO metadata | Listing page functional with seed posts | 1.3, 2.1 | M |
| 4.2 | **Blog post detail page** | `/[locale]/blog/[slug]` with rich text rendering, cover image, author, date, reading time, tags, share links, "related posts" at bottom | Post renders with full rich text (headings, code blocks, images, links); related posts show 2-3 relevant entries; SEO + OG correct; i18n | Post pages functional with styled typography | 1.3, 2.1 | M |
| 4.3 | **Blog categories & tags pages** | `/[locale]/blog/category/[slug]` and `/[locale]/blog/tag/[slug]` listing pages | Filtered views render correctly; breadcrumbs work; empty states handled | Category/tag pages functional | 4.1 | S |
| 4.4 | **Blog SEO: sitemap + RSS** | Auto-generated sitemap.xml including all blog posts (both locales); RSS feed for blog | Sitemap validates; RSS feed parseable; both auto-update when new posts are published | Sitemap + RSS accessible | 4.1, 4.2 | S |

---

### Milestone 5 — Command Palette & Navigation Polish

**Goal:** Command palette functional, all navigation paths polished, keyboard accessibility verified.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 5.1 | **Command palette (⌘K)** | cmdk-based command palette: search pages, blog posts, case studies; navigate to any section; keyboard-first; respects current locale | Opens with ⌘K / Ctrl+K; search returns relevant results; Enter navigates; Esc closes; results update as user types; items from Payload | Accessible (ARIA dialog, focus trap) | 3.x, 4.x | M |
| 5.2 | **Keyboard navigation audit** | Full keyboard navigation audit: all interactive elements focusable, visible focus rings, logical tab order, skip-to-content link | Tab through entire site without mouse; all actions achievable via keyboard; focus never trapped unexpectedly | Audit checklist completed | 5.1 | S |

---

### Milestone 6 — Analytics, Performance & Production Readiness

**Goal:** Analytics tracking, performance optimization, security hardening, and production deployment.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 6.1 | **Umami setup** | Deploy Umami on Railway (Docker); configure tracking script in Next.js; dashboard accessible | Umami dashboard shows page views; tracking works on both locales; no impact on Lighthouse score; GDPR-friendly (no cookies) | Analytics recording in production | 0.5 | M |
| 6.2 | **Performance optimization** | Image optimization audit (all images via Next.js Image with proper sizing/formats); font subsetting; critical CSS; bundle analysis; lazy loading below-fold sections | Lighthouse Performance ≥ 90 on all pages; LCP < 2.5s; CLS < 0.1; FID < 100ms; bundle size reasonable | Performance report generated | 3.x, 4.x | M |
| 6.3 | **Security hardening** | CSP headers, HSTS, X-Frame-Options, X-Content-Type-Options; rate limiting on contact form API; Payload admin rate limiting; input sanitization on form | Security headers present (verify with securityheaders.com); form rate limited; no XSS vectors in form submission; admin brute-force protected | Security checklist completed | 3.6 | M |
| 6.4 | **Accessibility audit** | Full WCAG 2.1 AA audit: color contrast, alt texts, form labels, ARIA attributes, screen reader testing, reduced motion support | Lighthouse Accessibility ≥ 90; no critical/serious axe-core violations; all images have alt text; form inputs labeled; color contrast ratio ≥ 4.5:1 | Audit report with zero critical issues | All | M |
| 6.5 | **Error monitoring** | Sentry integration for runtime error tracking (client + server); source maps uploaded; alert rules configured | Errors captured in Sentry dashboard; source maps resolve correctly; alert on 5xx spike | 0.5 | S |
| 6.6 | **Production deploy & domain** | Final Railway production configuration; custom domain setup; SSL certificate; environment variables for production; health check verified | Site accessible on custom domain; SSL working; all env vars set; `/health` returns 200; Payload admin accessible | All | S |

---

### Milestone 7 — Testing & Documentation

**Goal:** Comprehensive test coverage and project documentation.

| # | Task | Description | Acceptance Criteria | Done Criteria | Dependencies | Complexity |
|---|------|-------------|-------------------|---------------|-------------|------------|
| 7.1 | **Unit tests** | Unit tests for: utility functions, i18n helpers, data transformers, form validation logic, SEO metadata generation | ≥ 80% coverage on business logic and utilities; all tests pass in CI | Test suite green in CI | All logic | M |
| 7.2 | **E2E tests** | Playwright E2E tests covering: homepage load (PT + EN), locale switching, navigation, case study flow, blog listing + detail, contact form submission, command palette, 404 page | All critical user flows covered; tests pass in CI; tests run against staging | E2E suite green in CI | 6.6 | L |
| 7.3 | **README + documentation** | README with: project overview, local setup instructions, env vars reference, deployment guide, architecture overview, content management guide for Payload admin | New developer can set up locally following README; all env vars documented; Payload admin usage explained | README reviewed and complete | All | S |

---

## 5. Milestone Dependency Graph

```
M0 (Scaffolding)
 ├── M1 (Content Model)
 │    ├── M3 (Landing Sections) ──┐
 │    └── M4 (Blog) ─────────────┤
 ├── M2 (i18n + Layout)          │
 │    ├── M3 ─────────────────────┤
 │    └── M4 ─────────────────────┤
 │                                │
 M5 (Command Palette) ◄──────────┤
 M6 (Analytics + Production) ◄───┘
 M7 (Testing + Docs) ◄── All
```

---

## 6. Estimated Timeline

| Milestone | Estimated Effort | Parallel? |
|-----------|-----------------|-----------|
| M0 — Scaffolding | 3–4 days | — |
| M1 — Content Model | 3–4 days | After M0 |
| M2 — i18n + Layout | 2–3 days | Parallel with M1 |
| M3 — Landing Sections | 7–10 days | After M1 + M2 |
| M4 — Blog | 4–5 days | Parallel with M3 (after M1 + M2) |
| M5 — Command Palette | 2 days | After M3 + M4 |
| M6 — Production Readiness | 4–5 days | After M5 |
| M7 — Testing + Docs | 4–5 days | Parallel with M6 |
| **Total** | **~30–38 days** | |

*Estimates assume solo development with focused work sessions.*
