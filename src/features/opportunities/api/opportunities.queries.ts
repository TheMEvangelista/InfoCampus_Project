import type { Opportunity } from "../types";
import { fetchOpportunities, fetchOpportunityById } from "./opportunities.api";
import { queryOptions } from "@tanstack/react-query";

export const opportunitiesKeys = {
  all: ["opportunities"] as const,
  list: () => [...opportunitiesKeys.all, "list"] as const,
  detail: (id: string) => [...opportunitiesKeys.all, "detail", id] as const,
};

export const opportunitiesQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: opportunitiesKeys.list(),
      queryFn: fetchOpportunities,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: opportunitiesKeys.detail(id),
      queryFn: () => fetchOpportunityById(id),
      enabled: !!id,
    }),
};
