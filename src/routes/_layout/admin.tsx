import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/CampusPages/AdminPage";

export const Route = createFileRoute("/_layout/admin")({
  head: () => ({
    meta: [
      { title: "Painel admin — InfoCampus" },
      { name: "description", content: "Visão geral da comunidade InfoCampus." },
      { property: "og:title", content: "Painel admin — InfoCampus" },
      { property: "og:description", content: "Visão geral da comunidade InfoCampus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});
