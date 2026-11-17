import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { CategoryPage } from "@/features/articles";
import { articlesQueryOptions, categoriesQueryOptions } from "@/features/articles/api/articles.queries";

export const Route = createFileRoute("/_layout/categoria/$slug")({
  head: () => ({
    meta: [
      { title: "Categoria — InfoCampus" },
      { name: "description", content: "Notícias por categoria no InfoCampus." },
      { property: "og:title", content: "Categoria — InfoCampus" },
      { property: "og:description", content: "Notícias por categoria no InfoCampus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context, params }) => {
    const queryClient = context.queryClient as QueryClient;
    await queryClient.ensureQueryData(articlesQueryOptions.list());
    await queryClient.ensureQueryData(categoriesQueryOptions.list());
  },
  component: CategoryRoute,
});

function CategoryRoute() {
  const { slug } = Route.useParams();
  return <CategoryPage slug={slug} />;
}
