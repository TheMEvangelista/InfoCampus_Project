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

export async function fetchEventById(id: string): Promise<CampusEvent | null> {
  const { data, error } = await supabase
    .from("events")
    .select("id,title,summary,location,starts_at")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return (data ?? null) as CampusEvent | null;
}
