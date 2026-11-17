import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { CommunityPage } from "@/features/communities";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";
import { postsQueryOptions } from "@/features/posts/api/posts.queries";

export const Route = createFileRoute("/_layout/comunidade/$slug")({
  head: () => ({ meta: [{ title: "Comunidade — InfoCampus" }, { name: "description", content: "Participe das comunidades acadêmicas do InfoCampus." }] }),
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    await queryClient.ensureQueryData(communitiesQueryOptions.list());
    await queryClient.ensureQueryData(postsQueryOptions.list());
  },
  component: CommunityRoute,
});

function CommunityRoute() {
  const { slug } = Route.useParams();
  return <CommunityPage slug={slug} />;
}
