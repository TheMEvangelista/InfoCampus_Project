import { supabase } from "@/integrations/supabase/client";
import type { Article, Category } from "../types";

export async function fetchArticles(): Promise<Article[]> {
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id,slug,title,subtitle,content,cover_url,created_at,featured,tags,author_id,category_id,published,profiles!articles_author_id_fkey(id,username,full_name,avatar_url),categories(id,slug,name,description)",
    )
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Article[];
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id,slug,title,subtitle,content,cover_url,created_at,featured,tags,author_id,category_id,published,profiles!articles_author_id_fkey(id,username,full_name,avatar_url),categories(id,slug,name,description)",
    )
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error) throw new Error(error.message);
  return (data ?? null) as Article | null;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id,slug,name,description")
    .order("name");

  if (error) throw new Error(error.message);
  return (data ?? []) as Category[];
}

export async function fetchCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from("categories")
    .select("id,slug,name,description")
    .eq("slug", slug)
    .single();

  if (error) throw new Error(error.message);
  return (data ?? null) as Category | null;
}

export async function fetchPendingArticles(): Promise<Article[]> {
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id,slug,title,subtitle,content,created_at,featured,profiles!articles_author_id_fkey(full_name,username)",
    )
    .eq("published", false)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Article[];
}

export async function createArticle(input: {
  title: string;
  slug: string;
  subtitle: string;
  content: string;
  cover_url: string | null;
  category_id: string | null;
  author_id: string;
}): Promise<Article> {
  const { data, error } = await supabase
    .from("articles")
    .insert({
      title: input.title,
      slug: input.slug,
      subtitle: input.subtitle,
      content: input.content,
      cover_url: input.cover_url,
      category_id: input.category_id,
      author_id: input.author_id,
      published: false,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Article;
}

export async function updateArticleStatus(
  id: string,
  updates: { published?: boolean; featured?: boolean },
): Promise<void> {
  const { error } = await supabase.from("articles").update(updates).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteArticle(id: string): Promise<void> {
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
