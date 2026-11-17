import { supabase } from "@/integrations/supabase/client";
import type { Community } from "../types";

export async function fetchCommunities(): Promise<Community[]> {
  const { data, error } = await supabase
    .from("communities")
    .select("id,slug,name,description,cover_url,community_members(user_id)")
    .order("name");

  if (error) throw new Error(error.message);
  return (data ?? []) as Community[];
}
