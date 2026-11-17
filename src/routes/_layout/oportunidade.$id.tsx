import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { OpportunityPage } from "@/features/opportunities";
import { opportunitiesQueryOptions } from "@/features/opportunities/api/opportunities.queries";

export const Route = createFileRoute("/_layout/oportunidade/$id")({
  head: () => ({
    meta: [
      { title: "Oportunidade — InfoCampus" },
      { name: "description", content: "Confira detalhes sobre esta oportunidade no IFMA." },
      { property: "og:title", content: "Oportunidade — InfoCampus" },
      { property: "og:description", content: "Confira detalhes sobre esta oportunidade no IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context, params }) => {
    const queryClient = context.queryClient as QueryClient;
    await queryClient.ensureQueryData(opportunitiesQueryOptions.detail(params.id));
    await queryClient.ensureQueryData(opportunitiesQueryOptions.list());
  },
  component: OpportunityRoute,
});

function OpportunityRoute() {
  const { id } = Route.useParams();
  return <OpportunityPage id={id} />;
}
