import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth";
import { articlesQueryOptions } from "@/features/articles/api/articles.queries";
import { postsQueryOptions } from "@/features/posts/api/posts.queries";
import { eventsQueryOptions } from "@/features/events/api/events.queries";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";
import { opportunitiesQueryOptions } from "@/features/opportunities/api/opportunities.queries";
import { createCalendarEntries, getEventCategory, type CategorizedEvent } from "@/features/events";
import { supabase } from "@/integrations/supabase/client";
import type { FeaturedSlide } from "../components/FeaturedCarousel";
import type { FeedFilter, FeedSort } from "../components/HomeCommunityFeed";

const favoriteCommunitiesStorageKey = "infocampus-favorite-communities";

export function useHomeData() {
  const { user } = useAuth();

  const articles = useQuery(articlesQueryOptions.list());
  const posts = useQuery(postsQueryOptions.list());
  const events = useQuery(eventsQueryOptions.list());
  const communities = useQuery(communitiesQueryOptions.list());
  const opportunities = useQuery(opportunitiesQueryOptions.list());

  const [communityFeedFilter, setCommunityFeedFilter] = useState<FeedFilter>("all");
  const [communityFeedSort, setCommunityFeedSort] = useState<FeedSort>("recent");
  const [communityListOpen, setCommunityListOpen] = useState(true);
  const [favoriteCommunityIds, setFavoriteCommunityIds] = useState<string[]>([]);
  const [activeEvent, setActiveEvent] = useState<CategorizedEvent | null>(null);

  // Amigos aceitos
  const { data: friendRequests = [] } = useQuery({
    queryKey: ["accepted-friends", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("friend_requests")
        .select("requester_id,recipient_id")
        .eq("status", "accepted")
        .or(`requester_id.eq.${user!.id},recipient_id.eq.${user!.id}`);
      if (error) throw error;
      return data ?? [];
    },
  });

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(favoriteCommunitiesStorageKey);
      if (!stored) return;
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.every((id) => typeof id === "string")) {
        setFavoriteCommunityIds(parsed);
      }
    } catch {
      // If local storage is unavailable or invalid, keep default
    }
  }, []);

  function toggleFavoriteCommunity(communityId: string) {
    const updated = favoriteCommunityIds.includes(communityId)
      ? favoriteCommunityIds.filter((id) => id !== communityId)
      : [...favoriteCommunityIds, communityId];
    setFavoriteCommunityIds(updated);
    try {
      window.localStorage.setItem(favoriteCommunitiesStorageKey, JSON.stringify(updated));
    } catch {
      // Keep session usable
    }
  }

  const listedCommunities = useMemo(() => {
    return [...(communities.data ?? [])].sort((a, b) => {
      const aFavorite =
        a.community_members.some((member) => member.user_id === user?.id) &&
        favoriteCommunityIds.includes(a.id);
      const bFavorite =
        b.community_members.some((member) => member.user_id === user?.id) &&
        favoriteCommunityIds.includes(b.id);
      if (aFavorite !== bFavorite) return aFavorite ? -1 : 1;
      return a.name.localeCompare(b.name, "pt-BR");
    });
  }, [communities.data, favoriteCommunityIds, user?.id]);

  const joinedCommunities = useMemo(
    () =>
      listedCommunities.filter((community) =>
        community.community_members.some((member) => member.user_id === user?.id),
      ),
    [listedCommunities, user?.id],
  );

  const otherCommunities = useMemo(
    () =>
      listedCommunities.filter(
        (community) => !community.community_members.some((member) => member.user_id === user?.id),
      ),
    [listedCommunities, user?.id],
  );

  const friendIds = useMemo(
    () =>
      new Set(
        friendRequests.map((request) =>
          request.requester_id === user?.id ? request.recipient_id : request.requester_id,
        ),
      ),
    [friendRequests, user?.id],
  );

  const communityMemberIds = useMemo(
    () =>
      new Set(
        joinedCommunities.flatMap((community) =>
          community.community_members.map((member) => member.user_id),
        ),
      ),
    [joinedCommunities],
  );

  const communityFeedPosts = useMemo(() => {
    return (posts.data ?? [])
      .filter((post) => {
        if (!friendIds.has(post.author_id) && !communityMemberIds.has(post.author_id)) return false;
        if (communityFeedFilter === "friends") return friendIds.has(post.author_id);
        if (communityFeedFilter === "communities")
          return joinedCommunities.some((community) => community.id === post.community_id);
        if (communityFeedFilter === "opportunities")
          return /\b(vaga|vagas|oportunidade|oportunidades|estágio|estagio)\b/i.test(
            `${post.content} ${post.link_urls.join(" ")}`,
          );
        return true;
      })
      .sort((a, b) =>
        communityFeedSort === "oldest"
          ? a.created_at.localeCompare(b.created_at)
          : communityFeedSort === "popular"
            ? b.post_likes.length - a.post_likes.length || b.created_at.localeCompare(a.created_at)
            : b.created_at.localeCompare(a.created_at),
      );
  }, [posts.data, friendIds, communityMemberIds, communityFeedFilter, communityFeedSort, joinedCommunities]);

  const homepageEvents = useMemo(() => {
    const currentMonth = new Date();
    const candidates = [
      ...createCalendarEntries(currentMonth),
      ...(events.data ?? []).map((event) => ({ ...event, category: getEventCategory(event) })),
    ].sort((a, b) => a.starts_at.localeCompare(b.starts_at));

    return [20, 21, 22, 29, 30].flatMap((day) => {
      const event = candidates.find((candidate) => {
        const startsAt = new Date(candidate.starts_at);
        return (
          startsAt.getDate() === day &&
          startsAt.getMonth() === currentMonth.getMonth() &&
          startsAt.getFullYear() === currentMonth.getFullYear()
        );
      });
      return event ? [event] : [];
    });
  }, [events.data]);

  const featuredSlides = useMemo<FeaturedSlide[]>(() => {
    const featuredNews = articles.data?.slice(0, 2) ?? [];
    const featuredOpportunity = opportunities.data?.[0];
    return [
      ...featuredNews.map((article) => ({ type: "news" as const, article })),
      ...(featuredOpportunity ? [{ type: "opportunity" as const, opportunity: featuredOpportunity }] : []),
    ];
  }, [articles.data, opportunities.data]);

  return {
    articles: articles.data ?? [],
    communityFeedPosts,
    communityFeedFilter,
    setCommunityFeedFilter,
    communityFeedSort,
    setCommunityFeedSort,
    communityListOpen,
    setCommunityListOpen,
    favoriteCommunityIds,
    toggleFavoriteCommunity,
    joinedCommunities,
    otherCommunities,
    homepageEvents,
    featuredSlides,
    activeEvent,
    setActiveEvent,
  };
}
