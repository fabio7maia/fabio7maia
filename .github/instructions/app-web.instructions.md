---
description: "Rules for the web Next.js app."
applyTo: "apps/web/**"
---

# web (Next.js)

- App Router in `src/app/`; Server Components by default, `"use client"` only where needed.
- Validate route handler and Server Action input with Zod; return explicit errors.
- Server-only code (environment, secrets) never reaches client components; only `NEXT_PUBLIC_*`
  variables reach the browser.
- Keep the `health`, `ready` and `version` route handlers.
- Skill: `nextjs-app`.
