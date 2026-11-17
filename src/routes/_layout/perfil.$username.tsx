import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { ProfilePage } from "@/features/profile";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";
import { postsQueryOptions } from "@/features/posts/api/posts.queries";

export const Route = createFileRoute("/_layout/perfil/$username")({
  head: () => ({
    meta: [
      { title: "Perfil — InfoCampus" },
      { name: "description", content: "Perfil de estudante no InfoCampus." },
      { property: "og:title", content: "Perfil — InfoCampus" },
      { property: "og:description", content: "Perfil de estudante no InfoCampus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    await queryClient.ensureQueryData(communitiesQueryOptions.list());
    await queryClient.ensureQueryData(postsQueryOptions.list());
  },
  component: ProfileRoute,
});

function ProfileRoute() {
  const { username } = Route.useParams();
  return <ProfilePage username={username} />;
}
