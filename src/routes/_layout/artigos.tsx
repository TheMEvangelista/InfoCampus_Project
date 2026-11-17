import { createFileRoute } from "@tanstack/react-router";
import { ArticlesListingPage } from "@/features/articles";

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
  component: ArticlesListingPage,
});
