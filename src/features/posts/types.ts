import type { Tables } from "@/integrations/supabase/types";

export type PostAuthor = Tables<"profiles">;

export type Post = Tables<"posts"> & {
  profiles: PostAuthor | null;
  communities: { name: string; slug: string } | null;
  post_likes: { user_id: string }[];
  comments: { id: string }[];
};
