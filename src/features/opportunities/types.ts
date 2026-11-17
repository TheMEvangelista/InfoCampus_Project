import type { Tables } from "@/integrations/supabase/types";

export type OpportunityAttachment = {
  name: string;
  url?: string;
};

export type Opportunity = Tables<"opportunities"> & {
  attachments?: OpportunityAttachment[];
  period?: string | null;
  edital_title?: string | null;
};
