import type { Article, Category } from "../types";
import {
  fetchArticles,
  fetchArticleBySlug,
  fetchCategories,
  fetchCategoryBySlug,
  fetchPendingArticles,
  createArticle,
  updateArticleStatus,
  deleteArticle,
} from "./articles.api";
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export const articlesKeys = {
  all: ["articles"] as const,
  list: () => [...articlesKeys.all, "list"] as const,
  detail: (slug: string) => [...articlesKeys.all, "detail", slug] as const,
  pending: () => [...articlesKeys.all, "pending"] as const,
};

export const articlesQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: articlesKeys.list(),
      queryFn: fetchArticles,
    }),
  detail: (slug: string) =>
    queryOptions({
      queryKey: articlesKeys.detail(slug),
      queryFn: () => fetchArticleBySlug(slug),
      enabled: !!slug,
    }),
  pending: () =>
    queryOptions({
      queryKey: articlesKeys.pending(),
      queryFn: fetchPendingArticles,
    }),
};

export function useCreateArticleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createArticle,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: articlesKeys.list() });
      void queryClient.invalidateQueries({ queryKey: articlesKeys.pending() });
    },
  });
}

export function useUpdateArticleStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { published?: boolean; featured?: boolean } }) =>
      updateArticleStatus(id, updates),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: articlesKeys.list() });
      void queryClient.invalidateQueries({ queryKey: articlesKeys.pending() });
    },
  });
}

export function useDeleteArticleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteArticle,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: articlesKeys.list() });
      void queryClient.invalidateQueries({ queryKey: articlesKeys.pending() });
    },
  });
}

export const categoriesKeys = {
  all: ["categories"] as const,
  list: () => [...categoriesKeys.all, "list"] as const,
  detail: (slug: string) => [...categoriesKeys.all, "detail", slug] as const,
};

export const categoriesQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: categoriesKeys.list(),
      queryFn: fetchCategories,
    }),
  detail: (slug: string) =>
    queryOptions({
      queryKey: categoriesKeys.detail(slug),
      queryFn: () => fetchCategoryBySlug(slug),
      enabled: !!slug,
    }),
};
