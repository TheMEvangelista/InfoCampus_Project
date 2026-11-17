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
  return (data ?? []) as unknown as Post[];
}
