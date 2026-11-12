import { createFileRoute } from "@tanstack/react-router";
import { EventsPage } from "@/components/CampusPages/EventsPage";

export const Route = createFileRoute("/_layout/eventos")({
  head: () => ({
    meta: [
      { title: "Eventos — InfoCampus" },
      { name: "description", content: "Encontros e atividades da comunidade do IFMA." },
      { property: "og:title", content: "Eventos — InfoCampus" },
      { property: "og:description", content: "Encontros e atividades da comunidade do IFMA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventsPage,
});
