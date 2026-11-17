import { createFileRoute } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { EventsPage } from "@/features/events";
import { eventsQueryOptions } from "@/features/events/api/events.queries";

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
  loader: async ({ context }) => {
    const queryClient = context.queryClient as QueryClient;
    return await queryClient.ensureQueryData(eventsQueryOptions.list());
  },
  component: EventsPage,
});
