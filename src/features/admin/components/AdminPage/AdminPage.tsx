import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BackButton, Empty, PageHeading, SectionHeading } from "@/shared/layout";
import { useAuth, useIsStaff, LoginPrompt } from "@/features/auth";
import { supabase } from "@/integrations/supabase/client";
import { dateLong } from "@/shared/lib";
import { Button } from "@/shared/ui/button";
import { articlesQueryOptions } from "@/features/articles/api/articles.queries";
import { postsQueryOptions } from "@/features/posts/api/posts.queries";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";
import { useUpdateArticleStatusMutation, useDeleteArticleMutation } from "@/features/articles/api/articles.queries";
export function AdminPage() {
  const { user } = useAuth();
  const { data: isStaff } = useIsStaff();
  const articles = useQuery(articlesQueryOptions.list());
  const posts = useQuery(postsQueryOptions.list());
  const communities = useQuery(communitiesQueryOptions.list());
  const updateStatus = useUpdateArticleStatusMutation();
  const deleteArticle = useDeleteArticleMutation();
  async function review(id: string, action: "approve" | "feature" | "reject") {
    if (
      action === "reject" &&
      !window.confirm("Rejeitar e excluir este artigo? Essa ação não pode ser desfeita.")
    )
      return;
    if (action === "reject") {
      deleteArticle.mutate(id, {
        onSuccess: () => {
          toast.success("Artigo rejeitado.");
        },
        onError: (error) => toast.error(error.message),
      });
    } else {
      updateStatus.mutate(
        { id, updates: action === "feature" ? { published: true, featured: true } : { published: true } },
        {
          onSuccess: () => {
            toast.success("Artigo publicado!");
          },
          onError: (error) => toast.error(error.message),
        },
      );
    }
  }
  return (
    <>
      <BackButton fallbackTo="/" />
      <PageHeading title="Painel admin" />
      {!user ? (
        <LoginPrompt />
      ) : isStaff ? (
        <div className="space-y-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["Artigos", articles.data?.length],
              ["Publicações", posts.data?.length],
              ["Comunidades", communities.data?.length],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-md border border-border bg-card p-6">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl font-extrabold text-primary-deep">{value ?? "—"}</p>
              </div>
            ))}
          </div>
          <section>
            <SectionHeading
              title={`Artigos pendentes${pending.data ? ` (${pending.data.length})` : ""}`}
            />
            <div className="space-y-4">
              {pending.data?.map((a) => (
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
                    <Button size="sm" onClick={() => review(a.id, "approve")}>
                      Aprovar
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => review(a.id, "feature")}>
                      Aprovar e destacar
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => review(a.id, "reject")}>
                      Rejeitar
                    </Button>
                  </div>
                </div>
              ))}
              {pending.data?.length === 0 && <Empty text="Nenhum artigo aguardando revisão." />}
              {pending.isError && <Empty text="Não foi possível carregar os artigos pendentes." />}
            </div>
          </section>
        </div>
      ) : (
        <Empty text="Você não tem permissão para acessar este painel." />
      )}
    </>
  );
}
