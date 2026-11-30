import { Button } from "@/shared/ui/button";
import { Empty, SectionHeading } from "@/shared/layout";
import { dateLong } from "@/shared/lib";
import type { Article } from "@/features/articles";

interface PendingArticlesReviewProps {
  articles?: Article[];
  isLoading?: boolean;
  isError?: boolean;
  onReview: (id: string, action: "approve" | "feature" | "reject") => void;
}

export function PendingArticlesReview({
  articles,
  isLoading,
  isError,
  onReview,
}: PendingArticlesReviewProps) {
  return (
    <section>
      <SectionHeading title={`Artigos pendentes${articles ? ` (${articles.length})` : ""}`} />
      <div className="space-y-4">
        {articles?.map((a) => (
          <div key={a.id} className="rounded-md border border-border bg-card p-5">
            <h3 className="text-base font-bold">{a.title}</h3>
            {a.subtitle && <p className="mt-1 text-sm text-muted-foreground">{a.subtitle}</p>}
            <p className="mt-2 text-xs text-muted-foreground">
              Por {a.profiles?.full_name ?? "Autor desconhecido"} · {dateLong(a.created_at)}
            </p>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-primary-deep">
                Ver conteúdo
              </summary>
              <div className="mt-2 whitespace-pre-line leading-7">{a.content}</div>
            </details>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => onReview(a.id, "approve")}>
                Aprovar
              </Button>
              <Button size="sm" variant="secondary" onClick={() => onReview(a.id, "feature")}>
                Aprovar e destacar
              </Button>
              <Button size="sm" variant="outline" onClick={() => onReview(a.id, "reject")}>
                Rejeitar
              </Button>
            </div>
          </div>
        ))}
        {articles?.length === 0 && !isLoading && (
          <Empty text="Nenhum artigo aguardando revisão." />
        )}
        {isError && <Empty text="Não foi possível carregar os artigos pendentes." />}
      </div>
    </section>
  );
}
