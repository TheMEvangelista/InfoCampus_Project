import { createFileRoute } from "@tanstack/react-router";
import { CommunityPage } from "@/components/CampusPages/CommunityPage";

export const Route = createFileRoute("/_layout/comunidade/$slug")({
  head: () => ({ meta: [{ title: "Comunidade — InfoCampus" }, { name: "description", content: "Participe das comunidades acadêmicas do InfoCampus." }] }),
  component: CommunityRoute,
});

function CommunityRoute() {
  const { slug } = Route.useParams();
  return <CommunityPage slug={slug} />;
}
