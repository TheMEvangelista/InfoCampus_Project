import type { Tables } from "@/integrations/supabase/types";

export type Author = Tables<"profiles">;

export type Category = Tables<"categories">;

export type Article = Tables<"articles"> & {
  profiles: Author | null;
  categories: Category | null;
};
