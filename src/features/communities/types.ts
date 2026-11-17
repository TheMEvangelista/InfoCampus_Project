import type { Tables } from "@/integrations/supabase/types";

export type Community = Tables<"communities"> & {
  community_members: { user_id: string }[];
};
