import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { NewsListingPage } from "@/features/articles";
import { articlesQueryOptions } from "@/features/articles/api/articles.queries";

export const Route = createFileRoute("/_layout/noticias")({
  head: () => ({
    meta: [
      { title: "Notícias — InfoCampus" },
      { name: "description", content: "Notícias e artigos recentes da comunidade do IFMA." },
      { property: "og:title", content: "Notícias — InfoCampus" },
      { property: "og:description", content: "Notícias e artigos recentes da comunidade do IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    return await queryClient.ensureQueryData(articlesQueryOptions.list());
  },
  component: NewsListingPage,
});
