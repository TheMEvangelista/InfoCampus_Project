import type { CampusEvent } from "../types";
import { fetchEvents, fetchEventById } from "./events.api";
import { queryOptions } from "@tanstack/react-query";

export const eventsKeys = {
  all: ["events"] as const,
  list: () => [...eventsKeys.all, "list"] as const,
  detail: (id: string) => [...eventsKeys.all, "detail", id] as const,
};

export const eventsQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: eventsKeys.list(),
      queryFn: fetchEvents,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: eventsKeys.detail(id),
      queryFn: () => fetchEventById(id),
      enabled: !!id,
    }),
};
