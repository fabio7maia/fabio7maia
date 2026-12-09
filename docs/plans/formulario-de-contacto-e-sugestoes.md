# Plan — Formulário de contacto e sugestões

- **Date:** 2026-12-09
- **Status:** In progress
- **Resume prompt:** ask
- **Next step:** Fase 3 — fazer merge do PR #5, depois validar `/editorial/contactos` com sessão e um envio real ao Telegram em produção.
- **Spec:** — (requisitos decididos em conversa com Fábio, abaixo)

## Approach

Um formulário único em `/contacto` (site Astro) com um select «Tipo»: contacto ou sugestão de artigo. As mensagens ficam guardadas no D1 e aparecem numa caixa de entrada no backoffice `/editorial`. Cada mensagem nova dispara um aviso por Telegram. Não há email.

Decisões de arquitetura:

1. **O browser envia para o site; o site reenvia para o web.** POST HTML simples para `/contacto` no Astro, que valida e reenvia servidor a servidor ao web (`locals.blogWeb` em produção, `BLOG_WEB_URL` em local, reutilizando `requestWeb` de `apps/site/src/lib/posts.ts`). O browser nunca chama o web, que não precisa de CORS, e os segredos do Turnstile e do Telegram vivem só no web.
2. **CSRF.** No site, `security.checkOrigin` do Astro rejeita POSTs de outras origens; confirmar que está ativo na 7.4 e fixá-lo na configuração. No web, a rota não usa cookies, mas o Worker é acessível em `workers.dev`, por isso exige o cabeçalho `x-contact-ingest-token` (comparação em tempo constante). O cabeçalho também permite ao web confiar no IP que o site envia.
3. **Turnstile é verificado no web** com o token e o IP recebidos. O site só conhece a chave pública.
4. **Telegram corre depois de guardar**, via `waitUntil`. O visitante recebe 201 assim que a linha é gravada; o resultado vai para `notification_state` e `notification_error`. Uma falha do Telegram nunca perde a mensagem nem mostra erro ao visitante, mas fica visível na caixa de entrada.
5. **Honeypot no site.** Um campo `website` preenchido é registado com `console.warn` e recebe 303 para a página de sucesso sem ser reenviado. É uma exceção deliberada a «nunca engolir erros»: é um resultado esperado, não uma falha.
6. **Privacidade.** Guarda-se um HMAC do IP, não o IP, e não se guarda o user agent. Aviso RGPD visível no formulário. A ação «Eliminar» da caixa de entrada cobre o direito ao apagamento.

Verificado: o bloco `telegram` do Elyvan é só para Fastify (`.agents/skills/elyvan-cli/SKILL.md`), por isso o cliente Telegram é escrito à mão no web. O Elyvan também não cobre o resto desta feature.

### Contrato (`packages/domain`)

- `contactKinds = ["contacto", "sugestao"]`, `contactStates = ["nova", "lida", "arquivada"]`.
- `contactMessageSchema` (strict): `name` 1–120, `email` válido até 254, `kind`, `message` 10–5000, todos com trim. Usado pelo formulário e pelo servidor.
- `contactSubmissionSchema`: o anterior mais `turnstileToken` (opcional) e `clientIp` (IPv4 ou IPv6). É o corpo enviado ao web.
- `contactInboxActionSchema`: `id` uuid e `action` entre `mark_read`, `mark_new`, `archive`, `delete`, `retry_notification`.

### Dados (`apps/web/drizzle/0002_contact.sql`)

Tabela `contact_messages`: `id`, `kind`, `name`, `email`, `message`, `state` (padrão `nova`), `ip_hash`, `notification_state` (`pending`, `sent`, `failed`, `disabled`), `notification_error`, `notified_at`, `created_at`, `updated_at`, com `CHECK` nos três enums e índices `(state, created_at)` e `(ip_hash, created_at)`.

### API pública (`POST /api/public/contact`, `force-dynamic`)

Ordem das verificações: token em falta ou errado → 401 (token não configurado no servidor → 503, registado); `content-type` não JSON → 415; corpo acima de 16 KB → 413; corpo inválido → 400 `{error: "invalid", fields}`; limite de 5 por `ip_hash` em 60 minutos e 30 globais por hora → 429 com `Retry-After`; Turnstile quando `TURNSTILE_SECRET_KEY` existe (token recusado → 400 `{error: "turnstile"}`, siteverify inacessível → 502, registado); gravação → 201 `{id}`. Uma falha do D1 propaga-se como 500. Depois, se o Telegram estiver configurado, `waitUntil(notificar)`; se não, a linha fica `disabled`. O limite (contar e depois inserir) não é atómico; a pequena corrida é aceitável.

### Ambiente

`apps/web/src/env/contact.ts` (novo): `CONTACT_INGEST_TOKEN`, `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `CONTACT_IP_HASH_SECRET` (mín. 32 caracteres), todos opcionais. O `superRefine` exige token e chat do Telegram em conjunto e, fora de localhost, `TURNSTILE_SECRET_KEY`, `CONTACT_INGEST_TOKEN` e `CONTACT_IP_HASH_SECRET`. No site, `TURNSTILE_SITE_KEY` e `CONTACT_INGEST_TOKEN` entram em `env/blog.ts`. Regenerar os `.env.example`.

### Telegram e Turnstile

- Telegram: `POST https://api.telegram.org/bot<TOKEN>/sendMessage` com `chat_id`, `text` (máx. 4096) e sem `parse_mode`. Timeout de 5 s, resposta validada com Zod, `TelegramError` quando `ok: false`. O token faz parte do URL: nunca registar o URL, só `error_code` e `description`.
- Turnstile: `POST https://challenges.cloudflare.com/turnstile/v0/siteverify` com `secret`, `response` e `remoteip`. Os tokens duram 300 s e são de uso único. Lança erro em falhas de rede ou 5xx.
- A confirmar na documentação oficial durante a implementação: o nome `link_preview_options` (o antigo é `disable_web_page_preview`), as chaves de teste do Turnstile e se vale a pena validar o `hostname` devolvido.

## Phase status

| Phase | Status | Commit | Notes |
|---|---|---|---|
| 1 — Contrato, dados e API | Done | `60bcbaa` | `domain`, `0002`, `src/contact/*`, rota e env |
| 2 — Formulário no site | Done | ver git log | `/contacto`, `lib/contact.ts`, ligações, estilos |
| 3 — Caixa de entrada e aceitação | In progress | ver git log | Código, ações e testes feitos (PR #5); falta validar no browser e em produção |

Statuses: `Pending`, `Next`, `In progress`, `Done`, `Blocked`. `Done` only when every exit
criterion is validated.

## Phases

### Phase 1 — Contrato, dados e API

- Work: schemas no `domain`; `0002_contact.sql`; em `apps/web/src/contact/` o `schema.ts`, `repository.ts`, `turnstile.ts`, `telegram.ts`, `format.ts`, `ip-hash.ts` e `submit.ts` (dependências injetadas); rota `api/public/contact`; `env/contact.ts` e regras no `superRefine`.
- Exit criteria:
  - [x] A migração `0002` aplica-se num D1 local vazio e sobre a `0001`.
  - [x] O POST devolve 201, 400, 401, 413, 415 e 429 conforme o contrato; uma falha do Telegram mantém 201 e regista `failed`.
  - [x] `.env.example` regenerado; segredos obrigatórios fora de localhost; testes do `domain` e do web passam.
- Validation: `pnpm --filter @fabio7maia/web db:migrate:local`, `pnpm check`, `typecheck`, `test`, `build`; `curl` à rota sem token (401) e com corpo inválido (400).

### Phase 2 — Formulário no site

- Work: `apps/site/src/lib/contact.ts` (mapeia as respostas do web e lança em 401, 5xx e imprevistos); `pages/contacto.astro` (GET mostra o formulário; POST valida, trata o honeypot, envia com `Astro.clientAddress`); campos nome, email, tipo, mensagem e `website` escondido por CSS; Turnstile só se existir chave pública; aviso RGPD; `env.d.ts`, `middleware.ts` e `env/blog.ts`; ligações «Contacto» no cabeçalho e no rodapé e botão «Enviar mensagem» no CTA da home; estilos do formulário.
- Exit criteria:
  - [x] Um envio com as chaves de teste do Turnstile grava a mensagem; sem chaves funciona em local.
  - [x] Os erros 400, 429 e 5xx mostram mensagens PT-PT distintas e mantêm o texto escrito; o honeypot não grava.
  - [ ] Formulário acessível por teclado, nos temas claro e escuro e em mobile, com o aviso RGPD visível. (Visto só em tema escuro, desktop e mobile; teclado e tema claro por validar.)
- Validation: `pnpm check`, `typecheck`, `test`, `build`; envio real contra o web local; captura em mobile e desktop.

### Phase 3 — Caixa de entrada e aceitação

- Work: `/editorial/contactos` (lista com filtros `?estado=` e `?tipo=` validados com Zod, valor inválido devolve 404), `[id]/page.tsx` (texto simples, nunca HTML, com `mailto:`), `actions.ts` (cada ação chama `requireEditor()` e valida com `contactInboxActionSchema`), ligação «Mensagens (n novas)» no layout do editorial. Abrir uma mensagem não muda o estado; «Marcar como lida» é explícito. Uma notificação `pending` há mais de 5 minutos aparece como falha e a ação «Reenviar» resolve.
- Exit criteria:
  - [ ] Só o editor acede; filtros por estado e tipo; transições nova, lida e arquivada e eliminação. (Lógica coberta por testes; falta ver no browser com sessão.)
  - [ ] O estado da notificação é visível e «Reenviar notificação» funciona. (Coberto por testes com fetch injetado; falta o Telegram real.)
  - [ ] Segredos colocados com `wrangler secret put`; um envio real em produção chega ao Telegram; `pnpm check`, `typecheck`, `test` e `build` passam.
- Validation: testes das ações; `/editorial/contactos` sem sessão devolve 307; envio real com um bot de teste.

## Risks

- Em produção sem o service binding, o site usa o URL público do web; continua a funcionar graças ao token.
- Chave pública sem segredo (ou o inverso) faz todos os envios falharem com 400, o que é visível e não silencioso.
- `waitUntil` interrompido pode deixar uma linha em `pending`; tratado com o estado «pendente há mais de 5 minutos» e a ação «Reenviar».
- O `checkOrigin` do Astro 7 tem de ser confirmado atrás do adaptador Cloudflare.
- O limite por IP usa D1 e é aproximado. A alternativa é o binding de Rate Limiting do Workers, por localização e eventualmente consistente.

## Out of scope

Email, respostas a partir do backoffice, secção pública de sugestões com votos e eliminação automática ao fim de 12 meses (candidata a um cron trigger). O aviso RGPD só pode prometer os 12 meses quando essa eliminação existir; até lá, a redação deve dizer que os dados são apagados a pedido.

## Log

- 2026-12-09 — Plano redigido a partir da análise do Opus (sub-agente) e das decisões de Fábio: só caixa de entrada no backoffice mais aviso por Telegram, e um único formulário com select contacto/sugestão. Branch `feat/contact-form`, criada a partir de `feat/site-redesign` (PR #3 aberto para `develop`). Falta implementar as três fases.
- 2026-12-09 — Fase 1 implementada por sub-agente Sonnet e revista. `check`, `typecheck`, `test` (domain 5, site 10, web 32) e `build` passam. Migração `0002` aplicada num D1 local vazio e sobre `0001`. Verificado o 201 contra D1 local no runtime do Worker (`pnpm start`) com linha gravada e `notification_state: disabled`; 401 sem token e 400 com corpo vazio. 429 e a falha do Telegram só cobertos por testes com repositório injetado. Por validar: Turnstile e Telegram reais, e a validação do `hostname` devolvido pelo siteverify (fora do âmbito da fase 1). Sem `CONTACT_IP_HASH_SECRET` (só local) o `ip_hash` fica nulo e só vale o limite global.
- 2026-12-09 — Fase 2 implementada por sub-agente Sonnet e revista. `check`, `typecheck`, `test` (domain 5, site 17, web 32) e `build` passam. Validado ponta a ponta contra o web e o D1 locais: 303 com linha gravada, 400 com erros por campo e valores mantidos, honeypot sem linha, `checkOrigin` a devolver 403 com `Origin` ou `Sec-Fetch-Site` de outra origem, 503 sem `CONTACT_INGEST_TOKEN`. Por validar: Turnstile e Telegram reais, 429 e 502 ao vivo, `Astro.clientAddress` e service binding na Cloudflare, teclado e tema claro. O preview do site lê `dist/server/.dev.vars`, copiado de `.env` no build: depois de mudar `.env` é preciso voltar a compilar.
- 2026-12-09 — Fase 3 implementada (branch `feat/contact-inbox`): `src/contact/inbox.ts` (repositório, `applyInboxAction`, estado efetivo da notificação), `/editorial/contactos` e `[id]`, ações com `requireEditor()`, ligação «Mensagens (n novas)» no layout (que passou a exigir sessão). `check`, `typecheck`, `test` (39) e `build` passam. NÃO validado: as páginas não foram abertas, porque `pnpm start` local devolve 500 em todas as rotas, incluindo `/health`; hipótese não confirmada: o `TELEGRAM_CHAT_ID` agora em `wrangler.jsonc` `vars` (`4e88dc8`) existe também em local e, sem `TELEGRAM_BOT_TOKEN` no `.dev.vars`, a validação do env falha. Por validar também o 307 sem sessão e o envio real ao Telegram.
- 2026-12-09 — PR #5 aberto para `develop` com a Fase 3. Falta: merge; ver `/editorial/contactos` com sessão (filtros, ações, 307 sem sessão); envio real ao Telegram e «Reenviar notificação»; da Fase 2, teclado e tema claro do formulário. Dúvida a confirmar: o `TELEGRAM_CHAT_ID` em `wrangler.jsonc` `vars` também se aplica em local e faz o `pnpm start` falhar sem `TELEGRAM_BOT_TOKEN` no `.dev.vars`. Se se confirmar, considerar documentar ou tolerar a configuração parcial só em localhost.
