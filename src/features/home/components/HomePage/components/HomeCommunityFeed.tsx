import { PostCard, type Post } from "@/features/posts";
import { Empty } from "@/shared/layout";

export type FeedFilter = "all" | "friends" | "communities" | "opportunities";
export type FeedSort = "recent" | "oldest" | "popular";

interface HomeCommunityFeedProps {
  posts: Post[];
  filter: FeedFilter;
  onFilterChange: (filter: FeedFilter) => void;
  sort: FeedSort;
  onSortChange: (sort: FeedSort) => void;
}

const FILTER_OPTIONS: Array<[FeedFilter, string]> = [
  ["all", "Todos os posts"],
  ["friends", "Amigos & conexões"],
  ["communities", "Minhas comunidades"],
  ["opportunities", "Vagas & oportunidades"],
];

const EMPTY_MESSAGES: Record<FeedFilter, string> = {
  friends: "Ainda não há publicações dos seus amigos.",
  communities: "Ainda não há publicações nas comunidades.",
  opportunities: "Nenhuma publicação sobre vagas ou oportunidades.",
  all: "Seja a primeira pessoa a publicar.",
};

export function HomeCommunityFeed({
  posts,
  filter,
  onFilterChange,
  sort,
  onSortChange,
}: HomeCommunityFeedProps) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Da comunidade</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe as atualizações dos seus amigos e das comunidades acadêmicas.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filtrar publicações da comunidade"
        >
          {FILTER_OPTIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              onClick={() => onFilterChange(value)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                filter === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          Ordenar:
          <select
            aria-label="Ordenar publicações"
            value={sort}
            onChange={(event) => onSortChange(event.target.value as FeedSort)}
            className="rounded-md border border-border bg-card px-2 py-1.5 font-semibold text-foreground"
          >
            <option value="recent">Mais recentes</option>
            <option value="oldest">Mais antigas</option>
            <option value="popular">Mais curtidas</option>
          </select>
        </label>
      </div>

      <div className="space-y-4">
        {posts.slice(0, 8).map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
        {posts.length === 0 && <Empty text={EMPTY_MESSAGES[filter]} />}
      </div>
    </section>
  );
}
