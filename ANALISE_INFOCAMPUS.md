# Análise — InfoCampus (arquitetura e código)

## Visão geral
- **Stack:** React 19 + TypeScript + TanStack Start/Router/Query, Vite 8, Tailwind 4/Radix, Supabase (Auth/Postgres/RLS/Storage), deploy alvo Cloudflare via Nitro (`vite.config.ts`, `src/router.tsx`, `src/start.ts`, `src/server.ts`).
- **Estrutura:** `src/routes` (file-based), `src/components` (shell/páginas/conteúdo/ui), `src/lib` (auth, acesso a dados, utilitários), `src/integrations/supabase`, migrações em `supabase/migrations`.
- **Modelo de dados:** base relacional com perfis, papéis, conteúdo social (artigos/posts/comentários/curtidas), comunidades, eventos, oportunidades, mensagens, notificações, salvos e denúncias; RLS habilitado e migrações evolutivas (`README.md`, `supabase/migrations/*`).

## Arquitetura e fluxo
- **Bootstrap:** `__root.tsx` provê `QueryClientProvider` + `AuthProvider` + layout base; `src/start.ts` registra `attachSupabaseAuth` em `functionMiddleware` e middlewares de erro/CSRF para server functions. `server.ts` normaliza erros de SSR engolidos pelo h3 (`src/routes/__root.tsx`, `src/start.ts`, `src/server.ts`, `src/router.tsx`).
- **Dados:** camada `src/lib/content.ts` expõe leituras Supabase; `src/hooks/useCampusData.tsx` concentra queries globais (artigos, posts, eventos, comunidades, categorias, oportunidades). Páginas consomem isso diretamente (ex.: `HomePage`, `AdminPage`, `ProfilePage`).
- **Auth/autorização:** sessão no cliente via `AuthProvider` (`src/lib/auth.tsx`), papéis via `user_roles` (`useIsAdmin`/`useIsStaff`), e enforcement forte no banco (RLS, triggers de e-mail institucional e moderação de artigos em `20261007000002_*`, `20261007000003_*`).
- **Busca:** utilitário central em `src/lib/search.ts` + UI em `src/components/SearchPage.tsx` e atalho no header (`AppShell/functions/useOpenSearchResult.ts`).

## Pontos a corrigir

### Críticos / altos
1. **Busca com risco de consulta malformada/injeção de filtro (PostgREST)**
   - `searchCampus` monta filtros dinâmicos em string: `.or(...)` e `tags.cs.{${JSON.stringify(term)}}` após `escapePattern` que substitui delimitadores por espaço (`src/lib/search.ts`). Termos com caracteres especiais/aspas/chaves ainda podem quebrar a sintaxe do filtro ou alterar o match; busca em `content`/texto com `ilike %term%` também não escala bem em tabela grande.
   - **Correção:** usar APIs/operadores parametrizados do cliente quando possível, sanitização robusta compatível com a gramática do PostgREST, limitar/normalizar campos pesquisados e considerar busca indexada (FTS/trigram) para conteúdo.

2. **`QueryClient` recriado a cada `getRouter()`**
   - `src/router.tsx` instancia `new QueryClient()` dentro de `getRouter` sem `defaultOptions`. Em SSR/hidratação isso pode descartar cache entre navegações/requests e dificulta controle de stale/retry/refetch; também implica comportamento padrão implícito.
   - **Correção:** definir ciclo de vida adequado do client (por request no SSR, estável no client) e `defaultOptions` explícitas (`staleTime`, `retry`, `refetchOnWindowFocus`) conforme o produto.

3. **Escala/performance: leituras amplas e agregação no cliente**
   - `useCampusData` dispara 6 queries globais para muitas telas (`src/hooks/useCampusData.tsx`); `content.posts()` traz likes/comentários embutidos e limitado a 40, `articles/events/communities/opportunities` sem paginação real (`src/lib/content.ts`).
   - `HomePage` e `ProfilePage` filtram/ordenam/derivam listas inteiras no cliente (amigos, comunidades, feeds, favoritos), e `MessagesPage` carrega **todas** as mensagens do usuário sem paginação (`MessagesPage.tsx`, `ProfilePage.tsx`, `HomePage.tsx`).
   - **Correção:** paginação/infinite query, contagens/agregações no banco ou RPC/views, queries por tela/necessidade, e índices alinhados aos filtros/ordenações usados.

4. **Duplicação/confusão em middleware de auth Supabase**
   - `src/integrations/supabase/auth-attacher.ts` define `attachSupabaseAuth` (usado em `start.ts`), mas `src/integrations/supabase/auth-middleware.ts` concatena `requireSupabaseAuth` **e** uma segunda definição/importação de `attachSupabaseAuth` no mesmo arquivo. Isso indica código duplicado/morto e risco de manutenção/uso do export errado.
   - **Correção:** manter um único módulo por responsabilidade (attacher client x require-auth server), remover duplicatas e exportar apenas o necessário.

### Médios
5. **Controle de acesso de UI inconsistente/nomenclatura enganosa**
   - `SidebarNav` obtém `isAdmin` via `useIsStaff()` e exibe “Painel admin”; a rota/página `/admin` permite staff (`isStaff`) (`SidebarNav.tsx`, `AdminPage.tsx`, `_layout/admin.tsx`). Se a intenção for só admin, há sobre-permissão de navegação/semântica; se for staff, rótulos/hooks devem refletir isso.
   - **Correção:** alinhar nomes (`isStaff`), rótulos e regra de acesso (e proteger no nível de rota/loader quando aplicável).

6. **Atualização de indicadores e dados em tempo real parcial**
   - `useUnreadCount` faz `select count` simples, sem polling/realtime/invalidação coordenada (`src/components/AppShell/functions/useUnreadCount.ts`); mensagens têm subscription e invalidation, notificações não.
   - **Correção:** subscription/realtime ou intervalo de refetch + invalidação após ações que geram/leem notificações.

7. **Mistura de dados canônicos com fallback/seed hardcoded**
   - `content.opportunities()` mescla registros do banco com `defaultOpportunities` (lista grande embutida com links externos) e faz fallback total para defaults em erro/vazio (`src/lib/content.ts`).
   - **Correção:** tratar seed/fallback como migração/dado de ambiente, não no bundle cliente; diferenciar claramente “sem dados” de “erro” e evitar expor conteúdo externo desatualizado silenciosamente.

8. **Arquivos órfãos em storage e efeitos colaterais de edição**
   - `Composer` faz upload para `post-media` e remove no descarte explícito, mas não há cleanup se o usuário abandonar a tela após upload (`src/components/CampusContent/Composer.tsx`). `EditProfilePage` salva avatar em `post-media` e, ao salvar, também atualiza e-mail de auth (`supabase.auth.updateUser`) na mesma ação (`EditProfilePage.tsx`).
   - **Correção:** política de cleanup (job/expiração/prefixo temporário) e separar fluxos sensíveis (perfil x alteração de e-mail) com confirmação/UX clara.

9. **Possível problema de runtime em comentários de post**
   - `PostCard` define `PostComments` que chama `useQuery`, mas o arquivo não importa `useQuery` (`src/components/CampusContent/PostCard.tsx`). Se ausente, quebra ao abrir comentários.
   - **Correção:** validar/importar dependências e cobrir com teste/lint de build.

10. **Busca/UX e validações pontuais**
   - `useOpenSearchResult` tenta match exato de username e, se falhar, redireciona sempre para busca de **artigos** (`AppShell/functions/useOpenSearchResult.ts`) — ignora intenção de achar pessoa/comunidade.
   - `WriteArticlePage` gera slug com timestamp; `EditProfilePage` restringe username mas permite atualização via RLS (há migração específica) — garantir alinhamento total entre validação UI, constraints e políticas.

### Baixos / manutenção e qualidade
11. **Componentes e páginas muito grandes/acopladas**
   - `HomePage`, `ProfilePage`, `MessagesPage`, `Composer`, `PostCard`, `AppShell` concentram estado, queries, mutações, regras de negócio e UI extensa (arquivos em `src/components/CampusPages/*`, `CampusContent/*`, `AppShell/*`).
   - **Correção:** extrair hooks de domínio (feed, amizade, mensagens, perfil), componentes menores e serviços de mutação; facilita testes e evolução.

12. **Observabilidade, erros e configuração**
   - `supabase/client.ts` lança erro e loga quando envs faltam (ok para falha rápida), mas há strings/mensagens com encoding corrompido visível no código lido (ex.: textos em PT com mojibake) — revisar encoding dos arquivos-fonte (UTF-8).
   - Query errors muitas vezes viram toast genérico ou estado vazio; padronizar tratamento (especialmente rede/RLS) melhora diagnóstico.

13. **Segurança/operacional (revisar conforme ambiente)**
   - `vite.config.ts` expõe dev server em `0.0.0.0`; `.env` presente no workspace (ignorado por git, não versionado segundo verificação) — manter segregação de chaves publishable/secret e nunca expor segredos no cliente.
   - RLS está bem desenhada na base, mas políticas/GRANTs evoluíram em migrações posteriores (`posts` ganhou colunas/controles como `link_urls`, `comments_enabled`); é importante auditar o estado final consolidado no banco remoto contra o app.

14. **Tooling e garantias**
   - Sem script de testes em `package.json`; `tsconfig` relaxa `noUnusedLocals/Parameters` e `noImplicitReturns`. CI/lint/typecheck/testes automatizados reduziriam regressões em fluxos críticos (auth, mensagens, RLS-dependent UX).

## Recomendações priorizadas
1. **Corrigir busca (segurança/sintaxe) e revisar `router.tsx`/QueryClient**.
2. **Otimizar dados:** paginação, queries por rota, agregações no servidor/banco, reduzir payload de posts/likes/comentários.
3. **Limpar arquitetura de integrações Supabase** (remover duplicatas de middleware, consolidar responsabilidades).
4. **Endurecer consistência de domínio:** staff/admin, notificações em tempo quase real, separação de fallback de oportunidades.
5. **Refatorar módulos grandes e adicionar verificações automatizadas** (lint, typecheck, testes de fluxos críticos).
