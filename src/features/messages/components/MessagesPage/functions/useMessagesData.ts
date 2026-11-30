import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { messagesQueryOptions } from "../../../api/messages.queries";
import type { MessageItem, Person } from "../types";

const FAVORITES_LIMIT = 3;

export function useMessagesData(userId?: string) {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (!userId) return;
    try {
      const value = localStorage.getItem(`message-favorites:${userId}`);
      setFavorites(value ? (JSON.parse(value) as string[]).slice(0, FAVORITES_LIMIT) : []);
    } catch {
      setFavorites([]);
    }
  }, [userId]);

  function toggleFavorite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((favorite) => favorite !== id)
      : [...favorites, id];
    if (next.length > FAVORITES_LIMIT) return false;
    setFavorites(next);
    if (userId) localStorage.setItem(`message-favorites:${userId}`, JSON.stringify(next));
    return true;
  }

  const {
    data: messages = [],
    isLoading: messagesLoading,
    isError: messagesError,
  } = useQuery(messagesQueryOptions.list(userId));

  const participantIdsKey = useMemo(() => {
    if (!userId || !messages.length) return "";
    const ids = [
      ...new Set(
        messages.flatMap((m) => [m.sender_id, m.recipient_id]).filter((id) => id !== userId),
      ),
    ];
    return ids.join(",");
  }, [messages, userId]);

  const { data: people = [] } = useQuery(
    messagesQueryOptions.people(userId, participantIdsKey || undefined),
  );

  const {
    data: friends = [],
    isLoading: friendsLoading,
    isError: friendsError,
  } = useQuery(messagesQueryOptions.friends(userId));

  const conversations = useMemo(() => {
    const groups: Record<string, MessageItem[]> = {};
    for (const message of messages) {
      const other = message.sender_id === userId ? message.recipient_id : message.sender_id;
      (groups[other] ??= []).push(message);
    }
    return groups;
  }, [messages, userId]);

  const sortedConversations = useMemo(
    () =>
      Object.entries(conversations)
        .flatMap(([id, list]) => {
          const last = list[list.length - 1];
          return last ? [{ id, list, last }] : [];
        })
        .sort(
          (a, b) =>
            Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)) ||
            b.last.created_at.localeCompare(a.last.created_at),
        ),
    [conversations, favorites],
  );

  const peopleById = useMemo(
    () => new Map([...people, ...friends].map((person) => [person.id, person])),
    [people, friends],
  );

  const friendIds = useMemo(() => new Set(friends.map((person) => person.id)), [friends]);

  const orderedFriends = useMemo(() => {
    const latestSentMessage = messages
      .filter((message) => message.sender_id === userId)
      .reduce<MessageItem | null>(
        (latest, message) =>
          !latest || message.created_at > latest.created_at ? message : latest,
        null,
      );
    const lastMessagedFriendId =
      latestSentMessage && friends.some((friend) => friend.id === latestSentMessage.recipient_id)
        ? latestSentMessage.recipient_id
        : null;

    if (!lastMessagedFriendId) return friends;
    const first = friends.find((friend) => friend.id === lastMessagedFriendId);
    return first ? [first, ...friends.filter((friend) => friend.id !== first.id)] : friends;
  }, [messages, userId, friends]);

  const friendConversations = useMemo(
    () =>
      orderedFriends.map((person) => {
        const list = conversations[person.id] ?? [];
        return { id: person.id, person, list, last: list[list.length - 1] };
      }),
    [orderedFriends, conversations],
  );

  const otherConversations = useMemo(
    () =>
      sortedConversations
        .filter(({ id }) => !friendIds.has(id))
        .map(({ id, list, last }) => ({ id, person: peopleById.get(id), list, last })),
    [sortedConversations, friendIds, peopleById],
  );

  return {
    messages,
    people,
    friends,
    favorites,
    toggleFavorite,
    conversations,
    sortedConversations,
    peopleById,
    orderedFriends,
    friendConversations,
    otherConversations,
    isLoading: messagesLoading || friendsLoading,
    isError: messagesError || friendsError,
  };
}
