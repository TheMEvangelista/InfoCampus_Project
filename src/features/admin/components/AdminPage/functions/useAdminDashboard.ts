import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  articlesQueryOptions,
  useUpdateArticleStatusMutation,
  useDeleteArticleMutation,
} from "@/features/articles/api/articles.queries";
import { postsQueryOptions } from "@/features/posts/api/posts.queries";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";

export function useAdminDashboard(isStaff: boolean) {
  const articles = useQuery(articlesQueryOptions.list());
  const posts = useQuery(postsQueryOptions.list());
  const communities = useQuery(communitiesQueryOptions.list());
  const pending = useQuery({
    ...articlesQueryOptions.pending(),
    enabled: isStaff,
  });

  const updateStatus = useUpdateArticleStatusMutation();
  const deleteArticle = useDeleteArticleMutation();

  function reviewArticle(id: string, action: "approve" | "feature" | "reject") {
    if (
      action === "reject" &&
      !window.confirm("Rejeitar e excluir este artigo? Essa ação não pode ser desfeita.")
    ) {
      return;
    }

    if (action === "reject") {
      deleteArticle.mutate(id, {
        onSuccess: () => {
          toast.success("Artigo rejeitado.");
        },
        onError: (error) => toast.error(error.message),
      });
    } else {
      updateStatus.mutate(
        {
          id,
          updates:
            action === "feature"
              ? { published: true, featured: true }
              : { published: true },
        },
        {
          onSuccess: () => {
            toast.success("Artigo publicado!");
          },
          onError: (error) => toast.error(error.message),
        },
      );
    }
  }

  return {
    articlesCount: articles.data?.length,
    postsCount: posts.data?.length,
    communitiesCount: communities.data?.length,
    pendingArticles: pending.data,
    isPendingLoading: pending.isLoading,
    isPendingError: pending.isError,
    reviewArticle,
  };
}
