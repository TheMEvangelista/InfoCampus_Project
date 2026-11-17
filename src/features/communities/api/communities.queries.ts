import type { Community } from "../types";
import { fetchCommunities, fetchCommunityBySlug } from "./communities.api";
import { queryOptions } from "@tanstack/react-query";

export const communitiesKeys = {
  all: ["communities"] as const,
  list: () => [...communitiesKeys.all, "list"] as const,
  detail: (slug: string) => [...communitiesKeys.all, "detail", slug] as const,
};

export const communitiesQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: communitiesKeys.list(),
      queryFn: fetchCommunities,
    }),
  detail: (slug: string) =>
    queryOptions({
      queryKey: communitiesKeys.detail(slug),
      queryFn: () => fetchCommunityBySlug(slug),
      enabled: !!slug,
    }),
};
