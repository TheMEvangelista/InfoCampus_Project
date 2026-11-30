# Relatório Final de Refatoração — InfoCampus

> **Documento:** `docs/REFATORACAO.md`  
> **Status:** Concluído (Etapa 6)  
> **Data:** Novembro de 2026  
> **Escopo:** Higienização, arquitetura de rotas, modularização por domínios (`features/` + `shared/`), desacoplamento da camada de dados (`api` + `queries`) e aplicação de princípios SOLID nos componentes centrais.

---

## 1. Árvore Final de Pastas

A estrutura do projeto foi reorganizada com foco em coesão funcional, alta legibilidade e clara separação de responsabilidades:

```text
src/
├── assets/                           # Arquivos estáticos e mídias locais
├── features/                         # Módulos de domínio desacoplados
│   ├── admin/                        # Painel administrativo e moderação
│   │   ├── components/
│   │   │   └── AdminPage/            # Página administrativa e subcomponentes
│   │   │       ├── components/       # AdminStats, PendingArticlesReview
│   │   │       └── functions/        # useAdminDashboard
│   │   └── index.ts                  # Ponto de exportação pública
│   ├── articles/                     # Artigos acadêmicos, notícias e categorias
│   │   ├── api/                      # articles.api.ts e articles.queries.ts
│   │   ├── components/               # ArticlePage, ArticleCard, ArticlesListingPage, etc.
│   │   ├── lib/                      # Utilitários específicos (articleImage.ts)
│   │   ├── types.ts                  # Tipagens de artigos
│   │   └── index.ts
│   ├── auth/                         # Autenticação, sessão e controle de acesso
│   │   ├── components/               # EntrarPage, ResetPasswordPage, LoginPrompt
│   │   ├── context/                  # AuthProvider e AuthContext
│   │   ├── hooks/                    # useProfile, useRoles
│   │   ├── lib/                      # Constantes de auth
│   │   ├── types.ts                  # Perfis, roles e dados de sessão
│   │   └── index.ts
│   ├── communities/                  # Comunidades temáticas e membros
│   │   ├── api/                      # communities.api.ts e communities.queries.ts
│   │   ├── components/               # CommunityPage, CommunitiesListingPage, CommunityTile
│   │   ├── types.ts
│   │   └── index.ts
│   ├── events/                       # Divulgação de eventos acadêmicos
│   │   ├── api/                      # events.api.ts e events.queries.ts
│   │   ├── components/               # EventsPage, EventRow, EventDetailsDialog
│   │   ├── lib/                      # Categorias de evento e dados estáticos
│   │   ├── types.ts
│   │   └── index.ts
│   ├── home/                         # Feed principal e consolidação da Home
│   │   ├── components/
│   │   │   └── HomePage/             # HomePage, FeaturedCarousel, HomeAside, etc.
│   │   └── index.ts
│   ├── messages/                     # Mensageria interna e conversas 1:1
│   │   ├── api/                      # messages.api.ts e messages.queries.ts
│   │   ├── components/               # MessagesPage, ConversationList, Thread, Composer
│   │   ├── types.ts
│   │   └── index.ts
│   ├── notifications/                # Notificações e alertas
│   │   ├── components/               # NotificationsPage
│   │   ├── functions/                # useUnreadCount
│   │   └── index.ts
│   ├── opportunities/                # Vagas, bolsas, estágios e cursos
│   │   ├── api/                      # opportunities.api.ts e opportunities.queries.ts
│   │   ├── components/               # OpportunitiesListingPage, OpportunityPage, OpportunityTile
│   │   ├── types.ts
│   │   └── index.ts
│   ├── posts/                        # Feed de publicações, comentários e curtidas
│   │   ├── api/                      # posts.api.ts e posts.queries.ts
│   │   ├── components/
│   │   │   ├── Composer/             # Publicador modularizado com hooks dedicados
│   │   │   └── PostCard/             # Card de post dividido (Header, Media, Actions, Comments)
│   │   ├── types.ts
│   │   └── index.ts
│   ├── profile/                      # Perfil de usuário e configurações
│   │   ├── components/               # ProfilePage, EditProfilePage, SettingsPage
│   │   └── index.ts
│   └── search/                       # Busca unificada
│       ├── components/               # SearchPage
│       ├── lib/                      # Utilitários de busca
│       └── index.ts
├── integrations/                     # Clientes de serviços externos
│   └── supabase/                     # Supabase client e tipos gerados do banco
├── routes/                           # Sistema de roteamento (TanStack Router)
│   ├── __root.tsx                    # Shell raiz
│   ├── _layout.tsx                   # Layout global com AppShell compartilhado
│   ├── entrar.tsx                    # Rota fora do AppShell (login/cadastro)
│   ├── redefinir-senha.tsx           # Rota fora do AppShell (redefinição)
│   └── _layout/                      # Rotas filhas com renderização persistente de layout
│       ├── admin.tsx
│       ├── artigo.$slug.tsx
│       ├── artigos.tsx
│       ├── buscar.tsx
│       ├── categoria.$slug.tsx
│       ├── comunidade.$slug.tsx
│       ├── comunidades.tsx
│       ├── configuracoes.tsx
│       ├── criar-artigo.tsx
│       ├── editar-perfil.tsx
│       ├── eventos.tsx
│       ├── index.tsx
│       ├── mensagens.tsx
│       ├── noticias.tsx
│       ├── notificacoes.tsx
│       ├── oportunidade.$id.tsx
│       ├── oportunidades.tsx
│       ├── perfil.$username.tsx
│       ├── privacidade.tsx
│       ├── recuperar-senha.tsx
│       └── termos.tsx
└── shared/                           # Recursos transversais e reutilizáveis
    ├── hooks/                        # Hooks utilitários globais (ex: use-mobile)
    ├── layout/                       # Componentes de estrutura e casca visual
    │   ├── AppShell/                 # Header, busca, menu de usuário e container principal
    │   ├── BackButton/
    │   ├── Empty/
    │   ├── FeedbackBanner/
    │   ├── LegalPage/
    │   ├── Logo/
    │   ├── PageHeading/
    │   ├── SectionHeading/
    │   └── SidebarNav/               # Navegação lateral e itens
    ├── lib/                          # Formatação, utilitários e tratamento de erros
    └── ui/                           # Primitivos de interface (shadcn/ui + Radix UI)
```

---

## 2. Tabela "Arquivo Antigo → Arquivo Novo"

| Arquivo / Diretório Antigo | Novo Caminho / Destino | Etapa / Motivação |
| :--- | :--- | :--- |
| `src/components/ui/*` | `src/shared/ui/*` | **Etapa 3** — Organização em camada transversal compartilhada |
| `src/components/AppShell/AppShell.tsx` | `src/shared/layout/AppShell/AppShell.tsx` | **Etapa 2, 3, 5** — Layout persistente e quebra em subcomponentes |
| `src/components/AppShell/SidebarNav.tsx` | `src/shared/layout/SidebarNav/SidebarNav.tsx` | **Etapa 3, 5** — Extração da configuração de itens para `navItems.ts` |
| `src/components/CampusContent/BackButton.tsx` | `src/shared/layout/BackButton/BackButton.tsx` | **Etapa 3** — Componente de navegação e layout compartilhado |
| `src/components/CampusContent/Empty.tsx` | `src/shared/layout/Empty/Empty.tsx` | **Etapa 3** — Estado vazio genérico |
| `src/components/CampusContent/FeedbackBanner.tsx` | `src/shared/layout/FeedbackBanner/FeedbackBanner.tsx` | **Etapa 3** — Feedback visual transversal |
| `src/components/CampusContent/Logo.tsx` | `src/shared/layout/Logo/Logo.tsx` | **Etapa 3** — Identidade visual comum |
| `src/components/CampusContent/PageHeading.tsx` | `src/shared/layout/PageHeading/PageHeading.tsx` | **Etapa 3** — Cabeçalho de página reutilizável |
| `src/components/CampusContent/SectionHeading.tsx` | `src/shared/layout/SectionHeading/SectionHeading.tsx` | **Etapa 3** — Cabeçalho de seção reutilizável |
| `src/components/CampusPages/LegalPage.tsx` | `src/shared/layout/LegalPage/LegalPage.tsx` | **Etapa 3** — Páginas informativas estáticas (termos/privacidade) |
| `src/lib/utils.ts` | `src/shared/lib/utils.ts` | **Etapa 3** — Consolidação da biblioteca de funções utilitárias |
| `src/lib/format.ts` | `src/shared/lib/format.ts` | **Etapa 3** — Formatação compartilhada de datas e valores |
| `src/lib/url.ts` | `src/shared/lib/url.ts` | **Etapa 3** — Manipulação de URLs e query params |
| `src/lib/error-capture.ts` | `src/shared/lib/error-capture.ts` | **Etapa 3** — Captura de exceções e telemetria |
| `src/lib/error-page.ts` | `src/shared/lib/error-page.ts` | **Etapa 3** — Renderização de erros em páginas |
| `src/hooks/use-mobile.tsx` | `src/shared/hooks/use-mobile.tsx` | **Etapa 3** — Hook responsivo comum |
| `src/hooks/useCampusData.tsx` | *Removido / Decomposto em queries por feature* | **Etapa 4** — Decomposição do monolito de dados em queries específicas |
| `src/lib/content.ts` | *Removido* | **Etapa 3, 4** — Substituído por contratos e APIs das features |
| `src/components/CampusPages/AdminPage.tsx` | `src/features/admin/components/AdminPage/AdminPage.tsx` | **Etapa 3, 5** — Modularizado com `AdminStats`, `PendingArticlesReview` e `useAdminDashboard` |
| `src/components/CampusContent/ArticleCard.tsx` | `src/features/articles/components/ArticleCard/ArticleCard.tsx` | **Etapa 3** — Domínio de artigos |
| `src/components/CampusPages/ArticlePage.tsx` | `src/features/articles/components/ArticlePage/ArticlePage.tsx` | **Etapa 3, 4** — Domínio de artigos + TanStack Query |
| `src/components/CampusPages/ListingPage.tsx` | `src/features/articles/components/ArticlesListingPage` e `NewsListingPage` | **Etapa 3** — Separação de responsabilidades de listagens |
| `src/components/CampusPages/CategoryPage.tsx` | `src/features/articles/components/CategoryPage/CategoryPage.tsx` | **Etapa 3, 4** |
| `src/components/CampusPages/WriteArticlePage.tsx` | `src/features/articles/components/WriteArticlePage/WriteArticlePage.tsx` | **Etapa 3, 4** |
| `src/components/CampusContent/articleImage.tsx` | `src/features/articles/lib/articleImage.ts` | **Etapa 3** — Utilitário puro de resolução de imagem |
| `src/components/EntrarPage/EntrarPage.tsx` | `src/features/auth/components/EntrarPage/EntrarPage.tsx` | **Etapa 3** — Domínio de autenticação |
| `src/components/CampusPages/LoginPrompt.tsx` | `src/features/auth/components/LoginPrompt/LoginPrompt.tsx` | **Etapa 3** — Componente de chamada para login |
| `src/components/CampusPages/ResetPasswordPage.tsx` | `src/features/auth/components/ResetPasswordPage/ResetPasswordPage.tsx` | **Etapa 3** — Redefinição e recuperação |
| *Novo contexto de sessão* | `src/features/auth/context/AuthProvider.tsx` | **Etapa 3** — Estado global reativo de autenticação |
| *Novos hooks de perfil e roles* | `src/features/auth/hooks/useProfile.ts`, `useRoles.ts` | **Etapa 3, 4** — Caching e sincronização de permissões |
| `src/components/CampusPages/CommunityPage.tsx` | `src/features/communities/components/CommunityPage/CommunityPage.tsx` | **Etapa 3, 4** — Página de comunidade com hook `useCommunityMembership` |
| `src/components/CampusContent/CommunityTile.tsx` | `src/features/communities/components/CommunityTile/CommunityTile.tsx` | **Etapa 3, 4** — Tile com mutação de adesão |
| `src/components/CampusPages/EventsPage.tsx` | `src/features/events/components/EventsPage/EventsPage.tsx` | **Etapa 3, 4** — Domínio de eventos |
| `src/components/CampusContent/EventDetailsDialog.tsx` | `src/features/events/components/EventDetailsDialog/EventDetailsDialog.tsx` | **Etapa 3** — Modal de detalhes |
| `src/components/CampusContent/EventRow.tsx` | `src/features/events/components/EventRow/EventRow.tsx` | **Etapa 3** — Linha da listagem de eventos |
| `src/components/CampusPages/HomePage.tsx` | `src/features/home/components/HomePage/HomePage.tsx` | **Etapa 3, 5** — Decomposto em Carrossel, Feed, Aside, Notícias e `useHomeData` |
| `src/components/CampusPages/MessagesPage.tsx` | `src/features/messages/components/MessagesPage/MessagesPage.tsx` | **Etapa 3, 5** — Decomposto em List, Thread, Composer e `useMessagesData` |
| `src/components/CampusPages/NotificationsPage.tsx` | `src/features/notifications/components/NotificationsPage/NotificationsPage.tsx` | **Etapa 3, 4** |
| `src/components/CampusPages/OpportunityPage.tsx` | `src/features/opportunities/components/OpportunityPage/OpportunityPage.tsx` | **Etapa 3, 4** |
| `src/components/CampusContent/OpportunityTile.tsx` | `src/features/opportunities/components/OpportunityTile/OpportunityTile.tsx` | **Etapa 3, 4** |
| `src/components/CampusContent/Composer.tsx` | `src/features/posts/components/Composer/Composer.tsx` | **Etapa 3, 5** — Decomposto com hooks dedicados (`useComposerPublish`, `usePostMediaUpload`) |
| `src/components/CampusContent/PostCard.tsx` | `src/features/posts/components/PostCard/PostCard.tsx` | **Etapa 3, 5** — Decomposto em Header, Media, Actions, Comments e `usePostActions` |
| `src/components/CampusPages/ProfilePage.tsx` | `src/features/profile/components/ProfilePage/ProfilePage.tsx` | **Etapa 3, 4** |
| `src/components/CampusPages/EditProfilePage.tsx` | `src/features/profile/components/EditProfilePage/EditProfilePage.tsx` | **Etapa 3** |
| `src/components/CampusPages/SettingsPage.tsx` | `src/features/profile/components/SettingsPage/SettingsPage.tsx` | **Etapa 3** |
| `src/components/SearchPage.tsx` | `src/features/search/components/SearchPage/SearchPage.tsx` | **Etapa 3** |

---

## 3. Decisões de Arquitetura e Justificativas

### 3.1. Layout de Rota Unificado (`routes/_layout.tsx`)
- **Problema anterior:** Cada página instanciava seu próprio `<AppShell>`, causando desmontagem e remonta completas da navegação, barra de rolagem e perda de estado de busca ao transitar entre rotas.
- **Decisão:** Criação da rota estrutural `_layout.tsx` do TanStack Router. O `AppShell` é instanciado uma única vez envolvendo o `<Outlet />`. Páginas que não devem ter barra lateral/superior (como login e redefinição de senha) residem fora do prefixo de layout (`routes/entrar.tsx`, `routes/redefinir-senha.tsx`).
- **Benefício:** Eliminação de renderizações desnecessárias, preservação do scroll, navegação instantânea e conformidade com as melhores práticas do TanStack Router.

### 3.2. Separação por Features e Camada Compartilhada (`features/*` vs `shared/*`)
- **Problema anterior:** Diretórios monolíticos (`CampusPages`, `CampusContent`, `components/ui`) com dependências circulares ocultas e misturas de domínios.
- **Decisão:** Adoção de arquitetura modular orientada a domínios de negócio (`features/<dominio>`), contendo cada um seus próprios componentes, endpoints de API, hooks/queries e contratos de tipo. Componentes sem regra de negócio residem exclusivamente em `shared/`.
- **Benefício:** Isolamento de falhas, facilidade para localizar funcionalidades, reuso consistente e facilidade de manutenção.

### 3.3. Desacoplamento da Camada de Dados (`api` + `queries`)
- **Problema anterior:** Um único hook monolítico (`useCampusData.tsx` com centenas de linhas) concentrava consultas heterogêneas misturadas diretamente no componente.
- **Decisão:**
  1. Criação de arquivos `<feature>.api.ts`: funções puras e assíncronas que interagem diretamente com o cliente Supabase.
  2. Criação de arquivos `<feature>.queries.ts`: factories de query options tipadas via `@tanstack/react-query` (`queryOptions({ ... })`), permitindo prefetching em loaders e consumo direto via `useQuery`.
- **Benefício:** Eliminação do acoplamento direto de componentes com o cliente do Supabase, possibilitando testes unitários nas funções de API e cache granular e reativo para cada entidade.

### 3.4. Princípios SOLID nos Componentes Centrais
- **Single Responsibility Principle (SRP):**
  - O `HomePage.tsx` foi decomposto em blocos semânticos: `FeaturedCarousel`, `HomeCommunityFeed`, `HomeRecentNews`, `HomeAside` e o orquestrador `useHomeData`.
  - O `MessagesPage.tsx` foi fracionado em `ConversationList`, `ConversationThread`, `MessageComposer` e o hook `useMessagesData`.
  - O `PostCard.tsx` foi dividido em `PostHeader`, `PostMedia`, `PostActions`, `PostComments` e `usePostActions`.
  - O `Composer.tsx` extraiu a gestão de mídia para `usePostMediaUpload`, publicação para `useComposerPublish`, além dos componentes `DestinationSelector` e `ComposerMediaAndLinks`.
- **Benefício:** Redução drástica da complexidade ciclomática, componentes menores que 150 linhas em sua maioria e facilidade para manutenção de regras de negócio isoladas.

---

## 4. Regras de Dependência e Como São Verificadas

### 4.1. Regras de Arquitetura
1. **Isolamento de Features:** Uma feature nunca deve depender internamente de implementações privadas de outra feature. Qualquer integração deve ocorrer através do contrato público exposto em `src/features/<nome>/index.ts` ou via tipos compartilhados.
2. **Direção Unidirecional de Dependência (`shared` nunca importa de `features`):** O diretório `src/shared` deve permanecer agnóstico de regras de negócio específicas da aplicação.
3. **Restrição de Acesso Direto ao Supabase:** Chamadas ao cliente `supabase` são restritas aos módulos `src/features/*/api`, `src/features/auth` e arquivos de infraestrutura em `src/integrations/`. Componentes de apresentação devem consumir dados via queries ou hooks dedicados.
4. **Padronização de Nomenclatura e Imports:** Não é permitido o uso de caminhos em maiúsculas (ex: `components/UI`) ou caminhos relativos longos onde o alias `@/` for aplicável.

### 4.2. Como Verificar no Ciclo de CI/CD
- **Compilação e Tipagem:**
  ```bash
  bun run build
  ```
- **Linter Estático:**
  ```bash
  bun run lint
  ```
- **Auditoria de Imports em Maiúsculas:**
  ```bash
  git grep -i "components/UI" src
  ```
- **Auditoria de Uso do Supabase Client:**
  ```bash
  git grep "integrations/supabase/client" src
  ```
  *(Deve listar exclusivamente arquivos em `features/*/api`, `features/auth`, `integrations` e infraestrutura de rota).*

---

## 5. Roteiro de Testes e Validação Funcional

Todas as 21 rotas canônicas da aplicação foram verificadas e encontram-se estruturadas e funcionais no roteador:
- `/` — Página inicial (feed e carrossel)
- `/noticias` — Listagem de notícias
- `/artigos` — Listagem de artigos acadêmicos
- `/artigo/$slug` — Detalhes do artigo com contadores de likes e comentários
- `/categoria/$slug` — Filtragem de conteúdos por categoria
- `/eventos` — Agenda de eventos acadêmicos
- `/oportunidades` — Listagem e filtros de estágios, bolsas, pesquisas e projetos
- `/oportunidade/$id` — Detalhes e contato para a oportunidade
- `/comunidades` — Listagem de comunidades
- `/mensagens` — Interface de conversas diretas
- `/notificacoes` — Central de notificações do usuário
- `/perfil/$username` — Perfil público e posts do autor
- `/configuracoes` — Configurações da conta
- `/criar-artigo` — Editor e submissão de artigos para moderação
- `/buscar` — Busca unificada com abas por domínio
- `/admin` — Painel de revisão e estatísticas para administradores
- `/entrar` — Autenticação unificada (login / cadastro)
- `/recuperar-senha` — Solicitação de recuperação
- `/redefinir-senha` — Criação de nova senha via token
- `/termos` — Termos de uso
- `/privacidade` — Política de privacidade

### Resultados dos Fluxos Principais
1. **Login & Cadastro:** Os formulários interagem com o `AuthProvider` e as funções de autenticação do Supabase, persistindo tokens e redirecionando usuários autenticados para `/`.
2. **Publicação de Posts:** O `Composer` suporta anexos de link e imagens, dispara inserções validadas pelo RLS e notifica o usuário via toasts sonner, atualizando a listagem do feed reativamente.
3. **Curtidas e Comentários:** O `PostCard` orquestra contadores e interações com mutações otimistas/reativas.
4. **Comunidades (Entrar / Sair):** O `CommunityTile` e `CommunityPage` gerenciam inscrições em `community_members` com feedback visual imediato.
5. **Mensageria:** A tela `/mensagens` lista conversas bilaterais, exibe o histórico de mensagens e envia mensagens com scroll automático e sincronização de leitura.
6. **Fluxo Editorial e Admin:** Criação de artigos em `/criar-artigo` com submissão para aprovação e posterior revisão/aprovação através de `PendingArticlesReview` no painel `/admin`.

---

## 6. O Que Ficou Pendente e Riscos Conhecidos

### Riscos e Oportunidades de Melhoria
1. **Regras ESLint Customizadas para Fronteiras de Módulos:**
   - Atualmente, as restrições arquiteturais são verificadas via scripts e convenções. Recomenda-se adicionar o plugin `eslint-plugin-import` com regras de restrição de paths (`no-restricted-imports`) para impedir de forma bloqueante no lint que `shared/` importe de `features/`.
2. **Advertências do Fast Refresh:**
   - Existem avisos pontuais de `react-refresh/only-export-components` em primitivos de UI (`button.tsx`, `form.tsx`, `badge.tsx`, etc.) que exportam variantes do `cva` no mesmo arquivo do componente. Essas variantes podem ser movidas para arquivos `.variants.ts` em uma limpeza posterior.
3. **Testes Automatizados End-to-End (E2E):**
   - Implementação de bateria de testes automatizados com Playwright para os fluxos de login, criação de post e aprovação editorial para garantir regressão zero em atualizações futuras.
4. **Migrações e Políticas de RLS:**
   - Garantir que qualquer nova tabela adicionada ao schema PostgreSQL contenha policies RLS validadas para evitar que usuários acessem registros restritos diretamente.
