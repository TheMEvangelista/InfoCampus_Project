import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { OpportunitiesListingPage } from "@/features/opportunities";
import { opportunitiesQueryOptions } from "@/features/opportunities/api/opportunities.queries";

export const Route = createFileRoute("/_layout/oportunidades")({
  head: () => ({
    meta: [
      { title: "Oportunidades — InfoCampus" },
      { name: "description", content: "Vagas, bolsas e projetos para estudantes do IFMA." },
      { property: "og:title", content: "Oportunidades — InfoCampus" },
      { property: "og:description", content: "Vagas, bolsas e projetos para estudantes do IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    return await queryClient.ensureQueryData(opportunitiesQueryOptions.list());
  },
  component: OpportunitiesListingPage,
});
