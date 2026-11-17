import type { Post } from "../types";
import {
  fetchPosts,
  fetchPostById,
  fetchPostsByAuthor,
  createPost,
  updatePost,
  deletePost,
  togglePostLike,
  createReport,
  createComment,
  fetchComments,
} from "./posts.api";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export const postsKeys = {
  all: ["posts"] as const,
  list: () => [...postsKeys.all, "list"] as const,
  detail: (id: string) => [...postsKeys.all, "detail", id] as const,
  byAuthor: (authorId: string) => [...postsKeys.all, "by-author", authorId] as const,
};

export const postsQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: postsKeys.list(),
      queryFn: fetchPosts,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: postsKeys.detail(id),
      queryFn: () => fetchPostById(id),
      enabled: !!id,
    }),
  byAuthor: (authorId: string) =>
    queryOptions({
      queryKey: postsKeys.byAuthor(authorId),
      queryFn: () => fetchPostsByAuthor(authorId),
      enabled: !!authorId,
    }),
};

export function useCreatePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.list() });
    },
  });
}

export function useUpdatePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { content?: string; comments_enabled?: boolean } }) =>
      updatePost(id, updates),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.list() });
    },
  });
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.list() });
    },
  });
}

export function useTogglePostLikeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, userId }: { postId: string; userId: string }) =>
      togglePostLike(postId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.list() });
    },
  });
}

export function useCreateReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.list() });
    },
  });
}

export const commentsKeys = {
  all: ["post-comments"] as const,
  byPost: (postId: string) => [...commentsKeys.all, postId] as const,
};

export const commentsQueryOptions = {
  byPost: (postId: string) =>
    queryOptions({
      queryKey: commentsKeys.byPost(postId),
      queryFn: () => fetchComments(postId),
      enabled: !!postId,
    }),
};

export function useCreateCommentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createComment,
    onSuccess: (_, { postId }: { postId: string }) => {
      void queryClient.invalidateQueries({ queryKey: commentsKeys.byPost(postId) });
      void queryClient.invalidateQueries({ queryKey: postsKeys.list() });
    },
  });
}
