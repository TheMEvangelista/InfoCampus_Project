import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { CommunitiesListingPage } from "@/features/communities";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";

export const Route = createFileRoute("/_layout/comunidades")({
  head: () => ({
    meta: [
      { title: "Comunidades — InfoCampus" },
      { name: "description", content: "Explore as comunidades de estudantes do IFMA." },
      { property: "og:title", content: "Comunidades — InfoCampus" },
      { property: "og:description", content: "Explore as comunidades de estudantes do IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    return await queryClient.ensureQueryData(communitiesQueryOptions.list());
  },
  component: CommunitiesListingPage,
});
