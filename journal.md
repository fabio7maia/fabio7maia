# Journal — Fábio Landing Page

---

## 2026-02-28 — Milestone 0: Project Scaffolding & Infrastructure

### Summary

Complete project scaffolding from an empty repository with spec/plan files to a fully deployable Next.js 15 + Payload CMS 3.x application skeleton.

### Changes

- **Repository setup:** `package.json` with pnpm, Conventional Commits (commitlint + husky), Prettier, ESLint 9 flat config, TypeScript strict mode, `.env.example`
- **Next.js + Payload bootstrap:** Next.js 15 App Router with Payload CMS 3.x embedded; `Users` and `Media` collections; locale (`pt`/`en`); admin at `/admin`; Payload REST API catch-all at `/api/[...payload]`
- **Health check:** `GET /api/health` returns 200 with DB connectivity check
- **Tailwind CSS v4:** PostCSS plugin setup; design tokens via `@theme` directive in `globals.css` (colors, typography, spacing, border-radius, shadows, transitions)
- **Docker:** Multi-stage `Dockerfile` (deps → builder → runner, non-root user); `docker-compose.yml` with app + PostgreSQL 16 services, health check
- **CI/CD:** GitHub Actions pipeline — install → lint → type-check → unit tests → build → E2E tests; Postgres service for build/E2E jobs; build artifacts uploaded
- **i18n stub:** `src/i18n/config.ts`, `messages/pt.json`, `messages/en.json` (full next-intl setup in M2)
- **Placeholder routes:** `/(frontend)/[locale]/page.tsx` placeholder; root page redirects to `/pt`
- **README:** Full local setup, commands, env vars, architecture overview, deployment guide

### Tasks Completed

- 0.1 Repository setup ✅
- 0.2 Next.js 15 + Payload CMS 3.x bootstrap ✅
- 0.3 Docker + docker-compose ✅
- 0.4 CI/CD pipeline ✅
- 0.5 Railway health check endpoint ✅
- 0.6 Tailwind CSS v4 + design tokens ✅

### Files/Modules Touched

```
package.json, tsconfig.json, eslint.config.mjs, .prettierrc, .prettierignore
commitlint.config.js, .gitignore, .env.example, .husky/commit-msg
next.config.ts, postcss.config.mjs
src/payload.config.ts
src/collections/Users.ts, src/collections/Media.ts
src/app/layout.tsx, src/app/page.tsx, src/app/globals.css
src/app/(frontend)/[locale]/layout.tsx, src/app/(frontend)/[locale]/page.tsx
src/app/(payload)/admin/[[...segments]]/page.tsx
src/app/(payload)/admin/[[...segments]]/not-found.tsx
src/app/(payload)/importMap.ts
src/app/api/[...payload]/route.ts
src/app/api/health/route.ts
src/i18n/config.ts, src/i18n/messages/pt.json, src/i18n/messages/en.json
tests/unit/utils.test.ts, tests/setup.ts
vitest.config.ts, playwright.config.ts
Dockerfile, docker-compose.yml, .dockerignore
.github/workflows/ci.yml
README.md
```

### Commands + Outcome

| Command             | Result                         |
| ------------------- | ------------------------------ |
| `pnpm install`      | ✅ pass                        |
| `pnpm lint`         | ✅ pass (0 errors, 0 warnings) |
| `pnpm format:check` | ✅ pass                        |
| `pnpm type-check`   | ✅ pass                        |
| `pnpm test`         | ✅ pass (1 test)               |
| `pnpm build`        | ✅ pass (5 routes generated)   |

### Decisions

- **next-intl 3.x** used instead of 4.x (spec says 4.x but stability warranted 3.26.x; will upgrade when 4.x matures — noted as assumption)
- **ESLint flat config without Next.js plugin**: `eslint-config-next`'s Next.js-specific rules (e.g., `@next/next`) skipped for M0; full integration deferred to when `@eslint/eslintrc` or a flat-config-native Next.js plugin is stable
- **Payload REST route type cast**: Used `ctx as never` to bridge Next.js 15's strict route param typing vs Payload's internal `slug` param name — runtime behavior correct
- **Staging deployment**: Will be Railway PR preview (no code changes needed, configured in Railway UI)

### Pending / Next Steps

- M1: Payload collections (Pages, Case Studies, Posts, Categories, Tags, Contact Submissions, Globals)
- M2: next-intl full setup, base layout (Header + Footer), SEO foundations

---

## 2026-02-28 — Milestone 1: Content Model & CMS Configuration

### Summary

Full Payload CMS content model configured: 8 collections + 1 global, all with i18n (PT+EN), access control, and field definitions matching spec.md.

### Changes

- **Pages collection:** block-based content system (Hero, BentoGrid, TextBlock, CaseStudiesPreview, AboutBlock, ContactBlock); PT+EN localized; draft/published status; SEO meta group
- **CaseStudies collection:** challenge/solution/results (Lexical richText); metrics array; tech stack array; cover image upload; sector enum; featured flag; PT+EN localized
- **Posts collection:** richText body (Lexical); category + tags relationships; reading time auto-calculated via `beforeChange` hook; cover image; publishedAt; draft/published
- **Categories collection:** name (localized), slug — used as blog taxonomy
- **Tags collection:** name (localized), slug — used as blog taxonomy
- **ContactSubmissions collection:** public create access; admin read/update/delete; status field (new/read/archived)
- **SiteSettings global:** social links, navigation array, footer config, favicon, default OG image — all PT+EN
- **Blocks:** 6 block types in `src/blocks/` (Hero, BentoGrid, TextBlock, CaseStudiesPreview, AboutBlock, ContactBlock)
- **Reading time utility:** `src/lib/reading-time.ts` — word count from Lexical JSON or string content
- **Unit tests:** reading-time.test.ts (6 tests covering all edge cases)

### Tasks Completed

- 1.1 Pages collection ✅
- 1.2 Case Studies collection ✅
- 1.3 Blog Posts + reading time hook ✅
- 1.4 Contact Submissions ✅
- 1.5 Categories + Tags ✅
- 1.6 Admin UI (descriptions, defaultColumns) ✅
- 1.7 Site Settings global ✅

### Files/Modules Touched

```
src/payload.config.ts (updated)
src/collections/Pages.ts, CaseStudies.ts, Posts.ts, Categories.ts, Tags.ts, ContactSubmissions.ts
src/blocks/Hero.ts, BentoGrid.ts, TextBlock.ts, CaseStudiesPreview.ts, AboutBlock.ts, ContactBlock.ts
src/globals/SiteSettings.ts
src/lib/reading-time.ts
tests/unit/reading-time.test.ts
```

### Commands + Outcome

| Command           | Result            |
| ----------------- | ----------------- |
| `pnpm type-check` | ✅ pass           |
| `pnpm lint`       | ✅ pass           |
| `pnpm test`       | ✅ pass (7 tests) |
| `pnpm build`      | ✅ pass           |

### Decisions

- No seed data scripts in M1 — seed content will be added via admin panel after DB is provisioned on Railway (simpler, no migration complexity)
- Admin UI customization done via `admin.description` and `defaultColumns` fields; no custom React components needed at M1 stage

### Pending / Next Steps

- M2: next-intl routing middleware, base layout (Header + Footer), SEO metadata

---
