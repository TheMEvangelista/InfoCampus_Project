import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchMessages,
  fetchPeopleByIds,
  fetchFriends,
  markMessagesAsRead,
  sendMessage,
} from "./messages.api";

export const messagesQueryOptions = {
  list: (userId?: string) =>
    queryOptions({
      queryKey: ["messages", userId],
      enabled: !!userId,
      refetchInterval: 10000,
      queryFn: () => (userId ? fetchMessages(userId) : Promise.resolve([])),
    }),
  people: (userId?: string, messageParticipantIds?: string) =>
    queryOptions({
      queryKey: ["message-people", userId, messageParticipantIds],
      enabled: !!userId && !!messageParticipantIds,
      queryFn: () => {
        if (!messageParticipantIds) return Promise.resolve([]);
        const ids = messageParticipantIds.split(",").filter(Boolean);
        return fetchPeopleByIds(ids);
      },
    }),
  friends: (userId?: string) =>
    queryOptions({
      queryKey: ["message-friends", userId],
      enabled: !!userId,
      queryFn: () => (userId ? fetchFriends(userId) : Promise.resolve([])),
    }),
};

export function useSendMessageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendMessage,
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["messages", variables.sender_id] });
    },
  });
}

export function useMarkMessagesAsReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ messageIds, userId }: { messageIds: string[]; userId: string }) =>
      markMessagesAsRead(messageIds),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["messages", variables.userId] });
    },
  });
}
