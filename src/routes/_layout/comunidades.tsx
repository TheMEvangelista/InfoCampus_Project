import { createFileRoute } from "@tanstack/react-router";
import { ListingPage } from "@/components/CampusPages/ListingPage";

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
  component: () => <ListingPage kind="comunidades" />,
});
