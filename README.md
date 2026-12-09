# fabio7maia

## Requirements

- Node.js 24 (see `.nvmrc`)
- pnpm 12.14.0 installed globally (for example `npm install -g pnpm@12.14.0`)

## Structure

| Path | Contents |
|---|---|
| `apps/site` | Public Astro site and professional profile |
| `apps/web` | Next.js editorial backoffice, Better Auth, D1 and MCP |
| `packages/domain` | Shared editorial contracts and Markdown renderer |
| `packages/config` | Shared TypeScript configuration |

Dependency versions are declared once in the `catalog` of `pnpm-workspace.yaml`; every
`package.json` references them as `catalog:`.

## Getting started

```bash
pnpm install
cp apps/site/.env.example apps/site/.env
cp apps/web/.env.example apps/web/.dev.vars
```

`astro preview` runs in workerd and reads `apps/site/.env` or `.dev.vars`, not the shell
environment; rebuild the site after changing them. Run the local web app with `--port 3001`
(`pnpm --filter @fabio7maia/web start --port 3001`).

In `apps/web/.dev.vars`, set `BETTER_AUTH_SECRET` to a random secret of at least 32 characters and
set `EDITOR_EMAIL` to the email of the editorial account you will provision. Keep the local
`BETTER_AUTH_URL` at `http://localhost:3001`. Then apply the migrations and provision the account.

```bash
pnpm --filter @fabio7maia/web db:migrate:local
read -rs -p 'Editorial password: ' blog_editor_password
printf '\n'
printf '%s' "$blog_editor_password" | pnpm --filter @fabio7maia/web auth:editor editor@example.com 'Fábio Maia'
unset blog_editor_password
pnpm dev
```

Use the same address for `EDITOR_EMAIL` and `auth:editor`. The Astro site runs on `http://localhost:4321`
and the backoffice on `http://localhost:3001/editorial`. Use `pnpm build` then `pnpm --filter <package> start`
to preview the build in the Workers runtime. When starting the web preview, pass `--port 3001` to
match the local OAuth origin and the Astro fallback. For `pnpm dev`, copy the web `.dev.vars` to
`.env.local` as well, so the Next.js development process can read the credentials.

## Connect editorial agents

The endpoint is `/mcp` on the web Worker. Create separate OAuth clients for ChatGPT and Codex and
use the exact callback URL and token authentication method shown by each client.

```bash
BETTER_AUTH_URL='<web-origin>' pnpm --filter @fabio7maia/web auth:client --remote \
  create '<client name>' '<callback URL>' '<token authentication method>'
```

For local testing, omit `--remote` and use the local web origin. The supported methods are
`none`, `client_secret_basic` and `client_secret_post`. The command prints OAuth client credentials
once. Save them in the client configuration. Use the `posts:write` scope and include `offline_access`
when the client needs a refresh token. To remove an agent's access, run
`pnpm --filter @fabio7maia/web auth:client --remote revoke '<client id>'`.

In ChatGPT, create a custom MCP plugin with OAuth and enter the registered client ID and secret.
In Codex, configure the MCP URL, OAuth client ID and a fixed loopback callback URL and port, then
run `codex mcp login` for the configured server. [ChatGPT](https://developers.openai.com/api/docs/guides/custom-mcp-server) · [Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

Agents use `submit_post`, `list_revision_requests`, `get_post_for_revision` and `submit_revision`.
Use the same `submissionKey` when retrying the same submission. In the backoffice, add comments
before requesting changes. Approval and publication are distinct actions. Unpublishing removes
public access while keeping the revision history.

## Deploy to Cloudflare

1. Authenticate Wrangler and create a D1 database for the web Worker with
   `pnpm --filter @fabio7maia/web exec wrangler d1 create fabio7maia-blog` when bootstrapping a new
   account. Set its database ID in `apps/web/wrangler.jsonc` and keep the preview ID for local D1.
2. Apply the remote migrations with `pnpm --filter @fabio7maia/web db:migrate:remote`.
3. Set `BETTER_AUTH_URL` to the canonical HTTPS origin of the web Worker and configure
   `BETTER_AUTH_SECRET` and `EDITOR_EMAIL` with Wrangler secrets. Provision the production account
   using the same stdin procedure as locally, passing `--remote` immediately after `auth:editor`.
4. From the workspace root, build and deploy the web Worker, then build and deploy the site Worker.

   ```bash
   pnpm --filter @fabio7maia/web build
   pnpm --filter @fabio7maia/web run deploy
   pnpm --filter @fabio7maia/site build:production
   pnpm --filter @fabio7maia/site exec wrangler deploy
   ```

5. Check `/health` and `/ready` on both services. Configure the two OAuth clients using the deployed
   web origin and verify submission, review and publication end to end.

## Scripts

Root scripts run in every workspace package through Turborepo; use `pnpm --filter <package> <script>`
to target one.

| Script | What it does |
|---|---|
| `pnpm dev` | Start every app in development mode |
| `pnpm build` | Build every app and package |
| `pnpm check` | Lint and format check (Biome) and `.env.example` freshness |
| `pnpm typecheck` | Type-check with TypeScript |
| `pnpm test` | Run the tests |

## Environment

Each app validates its environment with Zod in `src/env/`. Regenerate `.env.example` with
`pnpm env:example` in the app after changing its schema. `pnpm check` detects a stale example.
The web Worker requires the Better Auth secret and editor email for authenticated operations.

## Project manifest

`elyvan.json` records how this project was generated (shape, apps, packages and blocks). The
project does not depend on the generator to install, build or run. The Cloudflare integration
uses custom app configuration. Elyvan 0.8.0 expects the Node Astro adapter and reports the
Cloudflare adapter and custom environment composition as template differences.
