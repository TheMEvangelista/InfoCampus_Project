import { supabase } from "@/integrations/supabase/client";
import type { Opportunity } from "../types";

export async function fetchOpportunities(): Promise<Opportunity[]> {
  const { data, error } = await supabase
    .from("opportunities")
    .select("id,title,type,description,deadline,link,edital_url,attachment_urls,registration_url,created_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Opportunity[];
}

export async function fetchOpportunityById(id: string): Promise<Opportunity | null> {
  const { data, error } = await supabase
    .from("opportunities")
    .select("id,title,type,description,deadline,link,edital_url,attachment_urls,registration_url,created_at")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return (data ?? null) as Opportunity | null;
}
