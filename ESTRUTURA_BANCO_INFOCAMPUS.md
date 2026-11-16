# Estrutura do banco de dados — InfoCampus

Documento consolidado a partir de `supabase/migrations/*` (schema base + alterações posteriores).  
Banco: **PostgreSQL (Supabase)** · schema principal: `public` · autenticação: `auth.users`.

---

## Visão geral

O InfoCampus modela um campus digital com:

- **Identidade e papéis** — perfis ligados a `auth.users`, papéis (`user_roles`)
- **Conteúdo editorial** — categorias, artigos, curtidas e comentários
- **Rede social** — posts, comunidades, amizades, curtidas, salvos
- **Agenda e oportunidades** — eventos e vagas/editais
- **Comunicação e moderação** — mensagens, notificações, denúncias
- **Storage** — bucket `post-media` para imagens de posts/avatar

A tabela `follows` existiu na versão inicial e foi **substituída** por `friend_requests` (migração `20261023174911`).

---

## Enums

| Enum | Valores |
|------|---------|
| `app_role` | `admin`, `editor`, `author`, `user` |
| `opportunity_type` | `estagio`, `emprego`, `bolsa`, `pesquisa`, `monitoria` |

---

## Diagrama de relacionamentos (ER)

```mermaid
erDiagram
  auth_users ||--|| profiles : "id"
  auth_users ||--o{ user_roles : "user_id"
  profiles ||--o{ articles : "author_id"
  categories ||--o{ articles : "category_id"
  profiles ||--o{ communities : "created_by"
  communities ||--o{ community_members : "community_id"
  profiles ||--o{ community_members : "user_id"
  profiles ||--o{ posts : "author_id"
  communities ||--o{ posts : "community_id"
  articles ||--o{ comments : "article_id"
  posts ||--o{ comments : "post_id"
  profiles ||--o{ comments : "author_id"
  articles ||--o{ article_likes : "article_id"
  profiles ||--o{ article_likes : "user_id"
  posts ||--o{ post_likes : "post_id"
  profiles ||--o{ post_likes : "user_id"
  profiles ||--o{ saved_items : "user_id"
  profiles ||--o{ friend_requests : "requester_id"
  profiles ||--o{ friend_requests : "recipient_id"
  profiles ||--o{ events : "created_by"
  profiles ||--o{ opportunities : "author_id"
  profiles ||--o{ messages : "sender_id"
  profiles ||--o{ messages : "recipient_id"
  profiles ||--o{ notifications : "user_id"
  profiles ||--o{ reports : "reporter_id"
```

---

## Entidades

### 1. `profiles` — Perfil do usuário

Espelho 1:1 de `auth.users`. Criado automaticamente no cadastro (`handle_new_user`).

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | FK → `auth.users(id)` ON DELETE CASCADE |
| `username` | `text` | não | UNIQUE; regex `^[a-z0-9_.]{3,30}$` |
| `full_name` | `text` | não | 3–100 caracteres |
| `avatar_url` | `text` | sim | URL http(s), ≤ 2048 |
| `bio` | `text` | sim | ≤ 500 |
| `links` | `jsonb` | não | default `[]` |
| `course` | `text` | sim | ≤ 120 |
| `cohort` | `text` | sim | ≤ 80 |
| `gender` | `text` | sim | `masculino` \| `feminino` \| `prefiro_nao_dizer` |
| `created_at` | `timestamptz` | não | `now()` |

**Relacionamentos:** centro do modelo — referenciado por quase todas as demais tabelas.

---

### 2. `user_roles` — Papéis de autorização

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `user_id` | `uuid` | não | FK → `auth.users(id)` ON DELETE CASCADE |
| `role` | `app_role` | não | UNIQUE (`user_id`, `role`) |

**Relacionamentos:** N papéis por usuário (`auth.users`). Funções `has_role`, `is_admin`, `is_staff` consultam esta tabela.

---

### 3. `categories` — Categorias de artigos

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `name` | `text` | não | 1–80 |
| `slug` | `text` | não | UNIQUE |
| `description` | `text` | sim | — |

**Relacionamentos:** 1 categoria → N `articles`.

---

### 4. `articles` — Artigos / notícias

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `title` | `text` | não | 1–200 |
| `slug` | `text` | não | UNIQUE |
| `subtitle` | `text` | sim | ≤ 300 |
| `content` | `text` | não | 1–100000 |
| `cover_url` | `text` | sim | URL http(s) |
| `tags` | `text[]` | não | default `{}` |
| `featured` | `boolean` | não | default `false` |
| `published` | `boolean` | não | default `false` (moderação via trigger) |
| `author_id` | `uuid` | sim | FK → `profiles(id)` ON DELETE SET NULL |
| `category_id` | `uuid` | sim | FK → `categories(id)` ON DELETE SET NULL |
| `created_at` | `timestamptz` | não | `now()` |

**Índices:** `(published, created_at desc)`, `author_id`, `category_id`.

**Relacionamentos:**
- N:1 → `profiles` (autor)
- N:1 → `categories`
- 1:N → `comments`, `article_likes`

---

### 5. `communities` — Comunidades

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `name` | `text` | não | 1–100 |
| `slug` | `text` | não | UNIQUE |
| `description` | `text` | sim | — |
| `cover_url` | `text` | sim | URL http(s) |
| `created_by` | `uuid` | sim | FK → `profiles(id)` ON DELETE SET NULL; default `auth.uid()` |
| `created_at` | `timestamptz` | não | `now()` |

**Relacionamentos:**
- N:1 → `profiles` (criador)
- 1:N → `community_members`, `posts`

---

### 6. `community_members` — Membros de comunidade

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `community_id` | `uuid` | não | PK composta; FK → `communities(id)` CASCADE |
| `user_id` | `uuid` | não | PK composta; FK → `profiles(id)` CASCADE |
| `joined_at` | `timestamptz` | não | `now()` |

**Relacionamentos:** N:N entre `profiles` e `communities`.

---

### 7. `posts` — Publicações do feed

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `author_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `community_id` | `uuid` | sim | FK → `communities(id)` SET NULL |
| `content` | `text` | não | 1–5000 |
| `image_url` | `text` | sim | URL http(s) |
| `link_urls` | `text[]` | não | default `{}`; máx. 10; sem null/vazio |
| `comments_enabled` | `boolean` | não | default `true` |
| `created_at` | `timestamptz` | não | `now()` |
| `updated_at` | `timestamptz` | não | `now()` (atualizado por trigger) |

**Índices:** `created_at desc`, `author_id`, `community_id`.

**Relacionamentos:**
- N:1 → `profiles` (autor)
- N:1 → `communities` (opcional)
- 1:N → `comments`, `post_likes`

> Colunas removidas historicamente: `video_url`, `link_url` (substituídas por `link_urls`).

---

### 8. `comments` — Comentários (artigo **ou** post)

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `article_id` | `uuid` | sim | FK → `articles(id)` CASCADE |
| `post_id` | `uuid` | sim | FK → `posts(id)` CASCADE |
| `author_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `content` | `text` | não | 1–2000 |
| `created_at` | `timestamptz` | não | `now()` |

**Constraint:** exatamente um alvo — `num_nonnulls(article_id, post_id) = 1`.  
Comentários em post só são aceitos se `posts.comments_enabled = true` (política RLS).

---

### 9. `article_likes` — Curtidas em artigos

| Coluna | Tipo | Nulo | Restrições |
|--------|------|------|------------|
| `article_id` | `uuid` | não | PK composta; FK → `articles` CASCADE |
| `user_id` | `uuid` | não | PK composta; FK → `profiles` CASCADE |

---

### 10. `post_likes` — Curtidas em posts

| Coluna | Tipo | Nulo | Restrições |
|--------|------|------|------------|
| `post_id` | `uuid` | não | PK composta; FK → `posts` CASCADE |
| `user_id` | `uuid` | não | PK composta; FK → `profiles` CASCADE |
| `created_at` | `timestamptz` | não | `now()` |

---

### 11. `saved_items` — Itens salvos / favoritos

| Coluna | Tipo | Nulo | Restrições |
|--------|------|------|------------|
| `user_id` | `uuid` | não | PK composta; FK → `profiles` CASCADE |
| `item_type` | `text` | não | `'post'` \| `'article'` |
| `item_id` | `uuid` | não | PK composta (polimórfico; sem FK formal) |
| `created_at` | `timestamptz` | não | `now()` |

**Relacionamentos:** N:1 → `profiles`. Referência lógica a `posts` ou `articles` via `(item_type, item_id)`.

---

### 12. `friend_requests` — Solicitações / amizades

Substitui a antiga tabela `follows`. Amizade = registro com `status = 'accepted'`.

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `requester_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `recipient_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `status` | `text` | não | default `'pending'`; `'pending'` \| `'accepted'` |
| `created_at` | `timestamptz` | não | `now()` |

**Constraints:** não pode ser consigo mesmo; UNIQUE (`requester_id`, `recipient_id`).

**Índices:** `(recipient_id, status)`, `(requester_id, status)`.

**Relacionamentos:** N:1 → `profiles` (solicitante e destinatário).

---

### 13. `events` — Eventos / agenda

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `title` | `text` | não | 1–200 |
| `summary` | `text` | sim | — |
| `location` | `text` | sim | — |
| `starts_at` | `timestamptz` | não | — |
| `created_by` | `uuid` | sim | FK → `profiles(id)` SET NULL; default `auth.uid()` |

**Índice:** `starts_at`.

---

### 14. `opportunities` — Oportunidades (estágio, emprego, etc.)

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `title` | `text` | não | 1–200 |
| `type` | `opportunity_type` | não | default `'estagio'` |
| `description` | `text` | não | — |
| `deadline` | `date` | sim | — |
| `link` | `text` | sim | URL http(s) |
| `edital_url` | `text` | sim | URL http(s) |
| `registration_url` | `text` | sim | URL http(s) |
| `attachment_urls` | `text[]` | não | default `{}`; máx. 10 |
| `author_id` | `uuid` | sim | FK → `profiles(id)` SET NULL; default `auth.uid()` |
| `created_at` | `timestamptz` | não | `now()` |

**Índice:** `created_at desc`.

---

### 15. `messages` — Mensagens privadas

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `sender_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `recipient_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `content` | `text` | não | 1–2000 |
| `read` | `boolean` | não | default `false` |
| `created_at` | `timestamptz` | não | `now()` |

**Constraint:** `sender_id <> recipient_id`.  
**Rate limit:** máx. 5 mensagens / 10 segundos por remetente (trigger).

---

### 16. `notifications` — Notificações in-app

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `user_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `type` | `text` | não | ver tipos abaixo |
| `message` | `text` | não | — |
| `link` | `text` | sim | — |
| `read` | `boolean` | não | default `false` |
| `created_at` | `timestamptz` | não | `now()` |

**Índice:** `(user_id, read, created_at desc)`.

**Tipos gerados por triggers (valores conhecidos):**

| `type` | Origem |
|--------|--------|
| `message` | nova mensagem |
| `comment` | novo comentário em artigo/post |
| `article` | artigo aprovado/publicado |
| `friend_request` | nova solicitação de amizade |
| `friend_accepted` | amizade aceita |
| `post_report` | denúncia de post (para staff) |

Inserção feita apenas por triggers (security definer); o cliente não cria notificações diretamente.

---

### 17. `reports` — Denúncias

| Coluna | Tipo | Nulo | Padrão / restrições |
|--------|------|------|---------------------|
| `id` | `uuid` PK | não | `gen_random_uuid()` |
| `reporter_id` | `uuid` | não | FK → `profiles(id)` CASCADE |
| `item_type` | `text` | não | polimórfico (ex.: `'post'`) |
| `item_id` | `uuid` | não | ID do item denunciado |
| `reason` | `text` | não | 1–1000 |
| `status` | `text` | não | default `'pending'` |
| `created_at` | `timestamptz` | não | `now()` |

**Índice:** `(status, created_at desc)`.  
Sem FK formal para o item; referência lógica via `(item_type, item_id)`.

---

## Relacionamentos — resumo

| De | Para | Cardinalidade | FK / mecanismo | ON DELETE |
|----|------|---------------|----------------|-----------|
| `profiles` | `auth.users` | 1:1 | `profiles.id` | CASCADE |
| `user_roles` | `auth.users` | N:1 | `user_id` | CASCADE |
| `articles` | `profiles` | N:1 | `author_id` | SET NULL |
| `articles` | `categories` | N:1 | `category_id` | SET NULL |
| `communities` | `profiles` | N:1 | `created_by` | SET NULL |
| `community_members` | `communities` | N:1 | `community_id` | CASCADE |
| `community_members` | `profiles` | N:1 | `user_id` | CASCADE |
| `posts` | `profiles` | N:1 | `author_id` | CASCADE |
| `posts` | `communities` | N:1 | `community_id` | SET NULL |
| `comments` | `articles` | N:1 | `article_id` (XOR) | CASCADE |
| `comments` | `posts` | N:1 | `post_id` (XOR) | CASCADE |
| `comments` | `profiles` | N:1 | `author_id` | CASCADE |
| `article_likes` | `articles` / `profiles` | N:N | PK composta | CASCADE |
| `post_likes` | `posts` / `profiles` | N:N | PK composta | CASCADE |
| `saved_items` | `profiles` | N:1 | `user_id` | CASCADE |
| `saved_items` | post/artigo | lógica | `item_type` + `item_id` | — |
| `friend_requests` | `profiles` | N:1 × 2 | requester / recipient | CASCADE |
| `events` | `profiles` | N:1 | `created_by` | SET NULL |
| `opportunities` | `profiles` | N:1 | `author_id` | SET NULL |
| `messages` | `profiles` | N:1 × 2 | sender / recipient | CASCADE |
| `notifications` | `profiles` | N:1 | `user_id` | CASCADE |
| `reports` | `profiles` | N:1 | `reporter_id` | CASCADE |
| `reports` | item | lógica | `item_type` + `item_id` | — |

### Relacionamentos N:N (via tabelas de junção)

| Entidade A | Entidade B | Tabela |
|------------|------------|--------|
| Usuário ↔ Comunidade | `community_members` |
| Usuário ↔ Artigo (curtida) | `article_likes` |
| Usuário ↔ Post (curtida) | `post_likes` |
| Usuário ↔ Usuário (amizade) | `friend_requests` (`status = accepted`) |

---

## Storage

| Bucket | Público | Limite | MIME permitidos |
|--------|---------|--------|-----------------|
| `post-media` | sim | 50 MB | `image/jpeg`, `image/png`, `image/webp`, `image/gif` |

Upload/delete restritos ao dono (`storage.foldername(name)[1] = auth.uid()`).

---

## Funções e triggers relevantes ao modelo

| Função / trigger | Efeito |
|------------------|--------|
| `enforce_institutional_email` | Só e-mail `@acad.ifma.edu.br` em `auth.users` |
| `handle_new_user` | Cria `profiles` + papel `user` no cadastro |
| `articles_guard` | Não-staff não publica/destaca artigos |
| `touch_updated_at` | Atualiza `posts.updated_at` |
| `enforce_message_rate_limit` | Limita rajadas de mensagens |
| `notify_*` | Gera linhas em `notifications` |
| `has_role` / `is_admin` / `is_staff` | Checagem de papéis (RLS/app) |

---

## Tabelas removidas (histórico)

| Tabela | Situação |
|--------|----------|
| `follows` | Removida; dados mútuos migrados para `friend_requests` com `status = 'accepted'` |

---

## Fontes

- `supabase/migrations/20261007000001_schema.sql` — schema base  
- `supabase/migrations/20261017000001_opportunity_resources.sql` — campos de edital/anexos  
- `supabase/migrations/20261023174911_profile_friends_and_academics.sql` — acadêmicos + amizades  
- `supabase/migrations/20261027140419_post_multiple_links_remove_video.sql` — `link_urls`  
- `supabase/migrations/20261029000001_post_comment_controls.sql` — `comments_enabled`  
- Demais migrações: RLS, triggers, seeds e storage  

*Gerado com base nas migrações do repositório (estado consolidado atual).*
