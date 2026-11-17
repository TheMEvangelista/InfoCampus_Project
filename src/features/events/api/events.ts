import { supabase } from "@/integrations/supabase/client";
import type { CampusEvent } from "../types";

export async function fetchEvents(): Promise<CampusEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select("id,title,summary,location,starts_at")
    .order("starts_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as CampusEvent[];
}
