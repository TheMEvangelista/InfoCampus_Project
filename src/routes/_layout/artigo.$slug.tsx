import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { ArticlePage } from "@/features/articles";
import { articlesQueryOptions } from "@/features/articles/api/articles.queries";

export const Route = createFileRoute("/_layout/artigo/$slug")({
  head: () => ({
    meta: [
      { title: "Artigo — InfoCampus" },
      { name: "description", content: "Leia um artigo da comunidade do IFMA." },
      { property: "og:title", content: "Artigo — InfoCampus" },
      { property: "og:description", content: "Leia um artigo da comunidade do IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context, params }) => {
    const queryClient = context.queryClient as QueryClient;
    return await queryClient.ensureQueryData(articlesQueryOptions.detail(params.slug));
  },
  component: ArticleRoute,
});

function ArticleRoute() {
  const { slug } = Route.useParams();
  return <ArticlePage slug={slug} />;
}
