# Blog da marca pessoal

- **Data:** 2026-12-09
- **Status:** In progress
- **Resume prompt:** ask
- **Next step:** Fase 2: validar o backoffice e o MCP editorial (código já esboçado) e fechar os critérios de saída.

## Resultado pretendido

Um blog de Fábio Maia, em português de Portugal, com um perfil profissional e um fluxo editorial em que o ChatGPT e o Codex escrevem e revêm artigos. Fábio decide quais versões aprovar, publicar ou retirar do site. A entrega inclui os dois serviços publicados e verificados na Cloudflare.

## Arquitetura

- `apps/site` mantém Astro e passa a usar o adaptador da Cloudflare para SSR. A homepage apresenta Fábio e os artigos publicados. `/sobre` desenvolve o perfil. Cada artigo tem uma URL estável.
- `apps/web` mantém Next.js App Router. Aloja o backoffice, o endpoint MCP remoto e a leitura pública de artigos. Usar OpenNext como primeira opção para preservar o build Next.js existente e verificar a compatibilidade das versões atuais no Worker.
- Next.js é o único serviço com acesso a D1. Astro pede a lista e o detalhe através de um contrato de leitura restrito aos artigos publicados, usando uma ligação entre Workers em produção.
- Cloudflare D1 fornece SQLite gerido. Usar Drizzle para os esquemas e as consultas, com migrações aplicadas por Wrangler. Desenvolvimento e testes usam D1 local. Guardar credenciais e segredos nos ambientes respetivos.
- Usar o CLI Elyvan para o que estiver disponível, incluindo `elyvan add package domain` para os contratos Zod partilhados. Os blocos `database` e `auth` disponíveis no Elyvan 0.8.0 são de Fastify e `web-auth` pressupõe essa API. A integração de D1, Better Auth no Next.js, Cloudflare Workers e MCP exige trabalho específico neste monorepo. O manifesto continua a descrever os blocos realmente gerados.

## Fluxo editorial

1. O agente autentica-se no MCP e submete título, resumo e corpo Markdown. O backoffice regista a sua identidade e cria uma versão para revisão.
2. Fábio lê a versão renderizada no backoffice e pode deixar vários comentários associados à versão. Ao selecionar «Pedir alterações», envia-os em conjunto para a fila de revisão.
3. Durante uma execução, o ChatGPT ou o Codex pode consultar a fila, ler a versão e os comentários e submeter uma nova versão. Qualquer agente editorial autorizado pode retomar o trabalho. O pedido de alterações não dispara uma execução.
4. Fábio aprova uma versão específica. A publicação é uma ação distinta que aponta o artigo público para a versão aprovada. Enquanto outra versão está a ser revista, a publicação anterior continua visível.
5. Fábio pode despublicar o artigo. A lista pública deixa de o incluir, a URL devolve 404 e o histórico editorial é preservado.

O MCP usa Streamable HTTP por HTTPS e autorização OAuth compatível com ChatGPT e Codex, com autorização limitada a operações editoriais de agente. Usar identidade associada à credencial para atribuição no histórico. A sessão web usa Better Auth, com uma conta editorial por email e palavra-passe e registo público desativado. Todas as transições são verificadas no servidor. As submissões devem tolerar reenvios e detetar versões desatualizadas.

## Perfil público

A primeira impressão liga o trabalho técnico à construção de produtos e à partilha de conhecimento. Usar os nomes dos pilares em inglês e as descrições em português.

| Pilar | Conteúdo |
| --- | --- |
| Engineering | Desenvolvimento de software, arquitetura, qualidade e boas práticas. |
| Artificial Intelligence | Agentes, automação, experimentação e IA aplicada a problemas reais. |
| Product & Innovation | Transformar ideias em produtos, ferramentas e soluções úteis. |
| Knowledge Sharing | Partilhar conhecimento, apoiar outros profissionais e contribuir para a comunidade. |

A homepage apresenta brevemente os quatro pilares e dá acesso aos artigos. A página `/sobre` inclui fotografia, percurso e uma seleção de projetos públicos. Tratar os pilares como temas de posicionamento e distinguir esse posicionamento de experiência ou resultados comprovados.

- Usar a fotografia pública do perfil do LinkedIn e o percurso profissional apresentado pelo próprio. As referências permitem mencionar gestão técnica de projetos, arquitetura de software e experiência com React. [LinkedIn](https://www.linkedin.com/in/fabio7maia/) · [Portefólio](https://fabio7maia.vercel.app/portfolio)
- Selecionar projetos que mostram trabalho concreto. Confirmar a descrição e o estado de cada repositório antes de lhe dar destaque. Candidatos iniciais incluem `react-flow-app`, `react-light-form` e `microfrontend-app-reactjs`. [GitHub](https://github.com/fabio7maia)
- A referência do IPB pode apoiar o tema de mentoria pois identifica Fábio Maia como supervisor pela ITSector. A lista da GitNation permite referir participação no React Summit 2021 se for relevante. [Instituto Politécnico de Bragança](https://bibliotecadigital.ipb.pt/server/api/core/bitstreams/15775271-2eaa-49ab-9427-fce4ef3615f5/content#page=1) · [GitNation](https://gitnation.com/events/react-summit-remote-edition-2021/attendees)

## Fases

| Fase | Estado | Commit |
| --- | --- | --- |
| 1 — Base Cloudflare e acesso editorial | Done | — |
| 2 — Backoffice e MCP editorial | Pending | — |
| 3 — Site público e perfil | Pending | — |
| 4 — Publicação e aceitação | Pending | — |

### 1 — Base Cloudflare e acesso editorial

Configurar os runtimes das duas aplicações, D1 e Drizzle no web, as primeiras migrações e a configuração de Better Auth. Definir o provisionamento da primeira conta de forma privada e as variáveis de cada aplicação. Preparar o contrato OAuth para o MCP conforme os clientes de referência.

- [x] Migrar uma base local vazia e iniciar as duas aplicações no runtime Cloudflare.
- [x] Validar `/health`, `/ready` e `/version` nas duas aplicações, incluindo a falha de readiness do web quando D1 está indisponível.
- [x] Validar login, logout, proteção das páginas e desativação do registo público.
- [x] Verificar os endpoints de descoberta OAuth, autorização com PKCE e escopos do MCP.

### 2 — Backoffice e MCP editorial

Implementar em `apps/web` o modelo de artigos, versões, comentários e publicação. Criar as ferramentas MCP de submissão, consulta e revisão e a interface para ler, comentar e decidir.

- [ ] Um agente autenticado pode submeter um artigo, ler pedidos pendentes e entregar uma revisão.
- [ ] O comentário pertence à versão certa e mantém-se no histórico após a revisão.
- [ ] A aprovação e a publicação são operações separadas, reservadas à conta editorial.
- [ ] Reenvios e revisões concorrentes mantêm o histórico consistente e não substituem a publicação por uma versão desatualizada.
- [ ] Testar permissões por operação, entradas inválidas, renderização segura de Markdown e consistência após falhas.

### 3 — Site público e perfil

Implementar em `apps/site` a homepage, a página de perfil e as páginas de artigo, com layout responsivo e conteúdo verificado. Renderizar os artigos com o mesmo comportamento Markdown da pré-visualização editorial.

- [ ] Perfil e homepage funcionam em mobile e desktop, com navegação por teclado e metadados próprios.
- [ ] Rascunhos, versões aprovadas por publicar e comentários editoriais ficam fora das respostas públicas.
- [ ] O site apresenta a versão publicada sem recompilar e a URL devolve 404 após despublicação.

### 4 — Publicação e aceitação

Publicar os Workers Astro e Next.js e aplicar as migrações ao D1 da conta Cloudflare. Usar endereços `workers.dev` inicialmente. Guardar os segredos na Cloudflare e configurar a ligação autenticada nos dois clientes.

- [ ] Executar `pnpm check`, `pnpm typecheck`, `pnpm test` e `pnpm build`, iniciar os builds e verificar `/health`.
- [ ] Confirmar os endereços HTTPS do site e backoffice e o funcionamento dos endpoints operacionais em produção.
- [ ] No ChatGPT e no Codex, validar ligação, submissão, leitura de comentários e reenvio de uma versão revista.
- [ ] Confirmar que aprovação, publicação e despublicação têm o efeito esperado no site público sem deixar conteúdo de teste publicado.
- [ ] Documentar configuração local, operação das migrações e comandos de deploy, sem incluir segredos.

## Dependências de validação

- Confirmar a compatibilidade da versão instalada de Next.js com o adaptador Cloudflare escolhido. A documentação confirma o suporte geral a Route Handlers e streaming. [OpenNext na Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [Astro na Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)
- Verificar escritas relacionadas no D1 com restrições e lotes atómicos onde for necessário. Usar D1 local nas validações antes da migração remota. [Cloudflare D1](https://developers.cloudflare.com/d1/) · [Drizzle e D1](https://orm.drizzle.team/docs/sqlite/connect-cloudflare-d1)
- Para a aceitação em produção, obter uma sessão Wrangler com permissão sobre a conta Cloudflare pretendida e acesso para testar o MCP no ChatGPT e no Codex. Fábio confirmou que já tem MCPs em uso. O teste ainda tem de confirmar o OAuth e as operações de escrita deste MCP. [MCP personalizado no ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) · [MCP no Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Limites da primeira entrega

A revisão é iniciada no backoffice e retomada pelos agentes quando voltam a executar. A primeira entrega usa uma conta editorial, comentários por versão e conteúdo público em português de Portugal.

## Log

- 2026-12-09 — Requisitos afinados em entrevista. Confirmados D1, publicação na Cloudflare, ChatGPT e Codex como clientes e os quatro pilares do perfil. Plano de implementação redigido. Fica por iniciar a fase 1.
- 2026-12-09 — Implementação iniciada na branch `feat/personal-blog`. Análise de integração e implementação distribuídas por sub-agentes.
- 2026-12-09 — Fase 1 em validação; código das fases 2–3 já esboçado e por validar. `pnpm check`, `typecheck`, `test` e `build` passam. Validados `/health`, `/ready` e `/version` nas duas apps (200), o 503 do `/ready` do site com a web parada e o 503 do `/ready` da web com D1 vazio. Verificados sem credenciais: `/editorial` redireciona (307) para `/sign-in`, `sign-out` sem Origin devolve 403, registo devolve 404 com a contagem de `user` inalterada, `/mcp` sem token devolve 401 e os metadados OAuth expõem os escopos `posts:write` e `offline_access`. Por validar: login e logout com a conta editorial, autorização com PKCE, troca de código, `/mcp` com token e escopo insuficiente (faltam credenciais e um cliente OAuth), e a migração de uma base vazia a partir do zero. O preview do site corre em workerd e só lê `.env`/`.dev.vars`; a web local deve correr com `--port 3001`.
- 2026-12-09 — Fábio confirmou ter validado a fase 1 (login/logout, OAuth com PKCE, migração D1), que passa a Done. Redesign visual do `apps/site` (direção AI Innovation Lab, com toques de engenharia minimalista e editorial; tema claro/escuro, tipografia self-hosted, movimento subtil) feito na branch `feat/site-redesign`, ainda dentro da fase 3.
