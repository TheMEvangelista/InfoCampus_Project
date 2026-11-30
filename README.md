# InfoCampus 🎓

**Informação, conexão e oportunidades em um só lugar.**

O **InfoCampus** é uma plataforma educacional que centraliza informações e incentiva a interação entre estudantes e integrantes da comunidade acadêmica. O sistema reúne conteúdos, comunidades, eventos e oportunidades em um ambiente digital colaborativo, facilitando o acesso ao conhecimento e a troca de experiências.

## 🎯 Objetivo

Promover um ambiente educacional mais conectado, acessível e participativo, no qual os usuários possam se informar, compartilhar conteúdos, interagir com outras pessoas e descobrir oportunidades relevantes para sua trajetória acadêmica e profissional.

## ✨ Funcionalidades e Módulos

A aplicação está organizada em domínios desacoplados (`features/`):

- **Perfis e Usuários (`profile`):** Informações pessoais, bio, avatar, configurações de conta e visualização de publicações do autor.
- **Autenticação e Permissões (`auth`):** Supabase Auth com gerenciamento de sessão reativo via contexto, login/cadastro e controle de papéis (`admin`, `editor`, `author`, `user`).
- **Artigos e Notícias (`articles`):** Publicações científicas e acadêmicas, notícias do campus, organização por categorias, tags e fluxo de criação/submissão.
- **Feed e Publicações (`posts`):** Criação de posts com suporte a textos, imagens e links, além de comentários e curtidas.
- **Comunidades (`communities`):** Espaços temáticos por curso, área de estudo ou interesse, com gestão de membros.
- **Eventos (`events`):** Agenda de palestras, workshops e eventos educacionais com informações completas e modal de detalhes.
- **Oportunidades (`opportunities`):** Divulgação de estágios, bolsas, pesquisas, vagas de emprego e projetos acadêmicos.
- **Comunicação (`messages` & `notifications`):** Mensageria bilateral entre usuários e central de notificações de interação.
- **Painel Administrativo (`admin`):** Métricas e revisão/aprovação editorial de artigos submetidos.
- **Busca Unificada (`search`):** Pesquisa integrada por publicações, artigos, usuários e comunidades.

## 🛠️ Tecnologias

| Camada                  | Tecnologias                     |
| ----------------------- | ------------------------------- |
| Interface               | React 19, TypeScript            |
| Aplicação e rotas       | TanStack Start, TanStack Router |
| Estilização             | Tailwind CSS 4, Radix UI        |
| Dados e estado          | TanStack Query (v5)             |
| Formulários e validação | React Hook Form, Zod            |
| Backend                 | Supabase                        |
| Banco de dados          | PostgreSQL 17                   |
| Runtime & Build         | Bun, Vite                       |

## 🏗️ Arquitetura do Frontend

O código-fonte segue a arquitetura orientada a domínios de negócio e camadas reutilizáveis:

```text
src/
├── features/        # Módulos de domínio desacoplados (api, components, hooks, types)
│   ├── admin/       # Dashboard administrativo e moderação
│   ├── articles/    # Artigos acadêmicos, notícias e categorias
│   ├── auth/        # Autenticação, sessão e controle de acesso
│   ├── communities/ # Comunidades acadêmicas e membros
│   ├── events/      # Eventos e workshops
│   ├── home/        # Feed principal, destaques e consolidação
│   ├── messages/    # Mensagens diretas entre usuários
│   ├── notifications/ # Notificações
│   ├── opportunities/ # Estágios, bolsas e projetos
│   ├── posts/       # Postagens, comentários e curtidas
│   ├── profile/     # Perfis e configurações de usuário
│   └── search/      # Busca global
├── routes/          # Rotas com TanStack Router (layout persistente via _layout.tsx)
├── shared/          # Primitivos transversais agnósticos a regras de domínio
│   ├── hooks/       # Hooks utilitários globais
│   ├── layout/      # Estrutura visual (AppShell, SidebarNav, cabeçalhos)
│   ├── lib/         # Funções utilitárias e tratamento de erro
│   └── ui/          # Componentes visuais base (Radix UI + shadcn)
└── integrations/    # Integrações externas (Supabase Client & Tipos)
```

Para detalhes sobre a refatoração, decisões de arquitetura e mapeamento de arquivos, consulte o [Relatório de Refatoração](docs/REFATORACAO.md).

## 🗃️ Estrutura de Dados

O banco de dados PostgreSQL (gerenciado via Supabase) conta com 17 tabelas com Row Level Security (RLS) habilitado:

| Domínio                 | Tabelas                                                                      |
| ----------------------- | ---------------------------------------------------------------------------- |
| Usuários e relações     | `profiles`, `user_roles`, `follows`                                          |
| Conteúdo e interações   | `articles`, `categories`, `posts`, `comments`, `article_likes`, `post_likes` |
| Comunidades             | `communities`, `community_members`                                           |
| Recursos educacionais   | `events`, `opportunities`                                                    |
| Comunicação             | `messages`, `notifications`                                                  |
| Organização e moderação | `saved_items`, `reports`                                                     |

## 🚀 Executando Localmente

**Pré-requisitos:** [Bun](https://bun.sh) (recomendado) ou Node.js (v20+).

1. Clone o repositório:
   ```bash
   git clone https://github.com/TheMEvangelista/InfoCampus_Project.git
   cd InfoCampus_Project
   ```

2. Instale as dependências:
   ```bash
   bun install
   ```

3. Configure o arquivo `.env` com as chaves do seu projeto Supabase:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
   ```

4. Inicie o servidor de desenvolvimento:
   ```bash
   bun run dev
   ```

### Scripts Disponíveis

| Comando                | Finalidade                                               |
| ---------------------- | -------------------------------------------------------- |
| `bun run dev`          | Inicia o ambiente de desenvolvimento local               |
| `bun run build`        | Compila e gera a versão de produção (.output)            |
| `bun run build:dev`    | Executa build com profiling em modo de desenvolvimento   |
| `bun run preview`      | Pré-visualiza o pacote compilado localmente              |
| `bun run lint`         | Executa a análise estática com ESLint                    |
| `bun run format`       | Formata todo o código com Prettier                       |
| `bun generate:routes`  | Gera as declarações de rotas do TanStack Router (`tsr`)  |

## 🔐 Segurança e Boas Práticas

- Todas as tabelas do schema público possuem políticas ativas de **Row Level Security (RLS)**.
- O acesso direto ao cliente do Supabase é isolado na camada de dados (`features/*/api` e `features/auth`), desacoplando as telas e os componentes de apresentação.
- Chaves de serviço/administrador jamais devem ser expostas no código do cliente.

---

**InfoCampus — conectando conhecimento, pessoas e oportunidades.**
