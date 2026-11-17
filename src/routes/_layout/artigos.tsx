import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { ArticlesListingPage } from "@/features/articles";
import { articlesQueryOptions } from "@/features/articles/api/articles.queries";

export const Route = createFileRoute("/_layout/artigos")({
  head: () => ({
    meta: [
      { title: "Artigos — InfoCampus" },
      { name: "description", content: "Ideias e histórias dos estudantes do IFMA." },
      { property: "og:title", content: "Artigos — InfoCampus" },
      { property: "og:description", content: "Ideias e histórias dos estudantes do IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    return await queryClient.ensureQueryData(articlesQueryOptions.list());
  },
  component: ArticlesListingPage,
});
