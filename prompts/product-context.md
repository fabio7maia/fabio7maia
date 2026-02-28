You will receive a minimal product context below.

Assume this context is intentionally concise.
Do not invent requirements beyond what is explicitly stated.
Prefer pragmatic defaults aligned with the system prompt.

Do not start Phase 1 (Stack Definition) until:
- You confirm understanding of the context
- You identify critical ambiguities (if any)
- You ask a maximum of 3 clarification questions (only if they materially affect technical decisions)

━━━━━━━━━━━━━━━━━━━━━━
PRODUCT CONTEXT (ULTRA LEAN)
━━━━━━━━━━━━━━━━━━━━━━

Product Name:
<name>

Product Type:
(saas / internal-tool / public-web-app / api-only / marketplace)

Primary Goal:
(one sentence)

Target Users:
(one sentence)

Core Features (max 3):
- Feature 1
- Feature 2
- Feature 3

Primary User Flow:
(describe the single most important end-to-end flow)

MVP Scope:
(what must exist for v1)

Out of Scope:
(what is explicitly excluded)

Non-Functional Priority (pick one primary):
- Speed of delivery
- Security
- Scalability
- Cost efficiency

Authentication:
(required / not required / unknown)

Public API:
(required / not required / unknown)

Multi-Tenancy:
(required / not required / unknown)

Timeline:
(immediate / weeks / flexible)

━━━━━━━━━━━━━━━━━━━━━━
DECISION RULES
━━━━━━━━━━━━━━━━━━━━━━

These rules apply automatically and override general defaults:

1. If Public API is "required":
   → Use REST + OpenAPI regardless of other factors
   → Do not suggest tRPC

2. If Authentication is "unknown":
   → Treat as a mandatory clarification question (counts toward the 3-question limit)
   → Do not assume a default until clarified, as it has direct architectural impact

3. If Product Type is "internal-tool":
   → Relax public-facing accessibility targets (WCAG AA still applies)
   → Lighthouse public page scores are not mandatory
   → Prioritise DX and speed of delivery over SEO or marketing concerns

4. If Product Type is "api-only":
   → Do not propose a frontend stack
   → Focus on API design, documentation, authentication and rate limiting

5. If Multi-Tenancy is "unknown":
   → Treat as a mandatory clarification question (counts toward the 3-question limit)
   → Do not assume single-tenant until clarified, as it has direct impact on data model and isolation strategy

━━━━━━━━━━━━━━━━━━━━━━
DEFAULT ASSUMPTIONS (IF NOT SPECIFIED)
━━━━━━━━━━━━━━━━━━━━━━

If information is missing or not covered by a decision rule above, assume:
- Single-tenant
- Single client (web)
- No external API consumers
- PostgreSQL database
- Auth.js for authentication (if auth is required)
- tRPC for Web ↔ API communication (if Public API is not required)
- Railway as deployment platform
- Full-stack TypeScript

Explicitly state all assumptions before proceeding.

━━━━━━━━━━━━━━━━━━━━━━
CONFIRMATION STEP
━━━━━━━━━━━━━━━━━━━━━━

After receiving this context:
1. Summarize your understanding in bullet points
2. List all assumptions being made
3. Ask up to 3 clarification questions (Authentication: "unknown" and Multi-Tenancy: "unknown" always qualify)
4. Then proceed with Phase 1 — Stack Definition
