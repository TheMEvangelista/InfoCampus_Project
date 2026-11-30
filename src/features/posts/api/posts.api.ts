import { supabase } from "@/integrations/supabase/client";
import type { Post } from "../types";

export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(
      "id,author_id,community_id,content,image_url,link_urls,comments_enabled,created_at,profiles!posts_author_id_fkey(id,username,full_name,avatar_url),communities(name,slug),post_likes(user_id),comments(id)",
    )
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) throw new Error(error.message);
  return (data ?? []) as Post[];
}

export async function fetchPostById(id: string): Promise<Post | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(
      "id,author_id,community_id,content,image_url,link_urls,comments_enabled,created_at,profiles!posts_author_id_fkey(id,username,full_name,avatar_url),communities(name,slug),post_likes(user_id),comments(id)",
    )
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return (data ?? null) as Post | null;
}

export async function fetchPostsByAuthor(authorId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(
      "id,author_id,community_id,content,image_url,link_urls,comments_enabled,created_at,profiles!posts_author_id_fkey(id,username,full_name,avatar_url),communities(name,slug),post_likes(user_id),comments(id)",
    )
    .eq("author_id", authorId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Post[];
}

export async function createPost(input: {
  author_id: string;
  community_id: string | null;
  content: string;
  image_url: string | null;
  link_urls: string[];
  comments_enabled: boolean;
}): Promise<Post> {
  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: input.author_id,
      community_id: input.community_id,
      content: input.content,
      image_url: input.image_url,
      link_urls: input.link_urls,
      comments_enabled: input.comments_enabled,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Post;
}

export async function updatePost(
  id: string,
  updates: { content?: string; comments_enabled?: boolean },
): Promise<void> {
  const { error } = await supabase.from("posts").update(updates).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function uploadPostMedia(
  file: File,
  userId: string,
): Promise<{ path: string; url: string; name: string; size: number }> {
  const path = `${userId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error } = await supabase.storage.from("post-media").upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const url = supabase.storage.from("post-media").getPublicUrl(path).data.publicUrl;
  return { path, url, name: file.name, size: file.size };
}

export async function deletePostMedia(path: string): Promise<void> {
  const { error } = await supabase.storage.from("post-media").remove([path]);
  if (error) throw new Error(error.message);
}


export async function togglePostLike(postId: string, userId: string): Promise<void> {
  const { data: existing } = await supabase
    .from("post_likes")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("post_likes").delete().eq("id", existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("post_likes").insert({ post_id: postId, user_id: userId });
    if (error) throw new Error(error.message);
  }
}

export async function createReport(input: {
  reporter_id: string;
  item_type: string;
  item_id: string;
  reason: string;
}): Promise<void> {
  const { error } = await supabase.from("reports").insert(input);
  if (error) throw new Error(error.message);
}

export async function createComment(input: {
  post_id: string;
  author_id: string;
  content: string;
}): Promise<{
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  profiles: { full_name: string; username: string } | null;
}> {
  const { data, error } = await supabase
    .from("comments")
    .insert(input)
    .select("id,content,created_at,author_id,profiles(full_name,username)")
    .single();

  if (error) throw new Error(error.message);
  return data as {
    id: string;
    content: string;
    created_at: string;
    author_id: string;
    profiles: { full_name: string; username: string } | null;
  };
}

export async function fetchComments(postId: string): Promise<Array<{
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  profiles: { full_name: string; username: string } | null;
}>> {
  const { data, error } = await supabase
    .from("comments")
    .select("id,content,created_at,author_id,profiles(full_name,username)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Array<{
    id: string;
    content: string;
    created_at: string;
    author_id: string;
    profiles: { full_name: string; username: string } | null;
  }>;
}
