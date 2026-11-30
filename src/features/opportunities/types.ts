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

export const OPPORTUNITY_TYPE_LABELS: Record<string, string> = {
  estagio: "Estágio",
  emprego: "Emprego",
  bolsa: "Bolsa",
  pesquisa: "Pesquisa",
  monitoria: "Monitoria",
  projeto: "Projeto",
  curso: "Curso",
  voluntariado: "Voluntariado",
  extensao: "Extensão",
} as const;

export function getOpportunityTypeLabel(type: string): string {
  return OPPORTUNITY_TYPE_LABELS[type.toLowerCase()] ?? type;
}
