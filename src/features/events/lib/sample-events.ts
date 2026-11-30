import type { CampusEvent } from "../types";

export type CalendarEntry = CampusEvent & { category: "event" | "holiday" };

interface HolidayDefinition {
  id: string;
  title: string;
  summary: string;
  location?: string;
  month: number; // 1-12
  day: number;
}

// Feriados Nacionais Oficiais do Brasil e Datas Acadêmicas Fixas
const NATIONAL_HOLIDAYS: HolidayDefinition[] = [
  {
    id: "confraternizacao-universal",
    title: "Confraternização Universal",
    summary: "Feriado Nacional (Ano Novo).",
    month: 1,
    day: 1,
  },
  {
    id: "tiradentes",
    title: "Tiradentes",
    summary: "Feriado Nacional.",
    month: 4,
    day: 21,
  },
  {
    id: "dia-do-trabalhador",
    title: "Dia Mundial do Trabalho",
    summary: "Feriado Nacional.",
    month: 5,
    day: 1,
  },
  {
    id: "independencia-do-brasil",
    title: "Independência do Brasil",
    summary: "Feriado Nacional (7 de Setembro).",
    month: 9,
    day: 7,
  },
  {
    id: "nossa-senhora-aparecida",
    title: "Dia de Nossa Senhora Aparecida",
    summary: "Feriado Nacional e Padroeira do Brasil.",
    month: 10,
    day: 12,
  },
  {
    id: "finados",
    title: "Dia de Finados",
    summary: "Feriado Nacional.",
    month: 11,
    day: 2,
  },
  {
    id: "proclamacao-da-republica",
    title: "Proclamação da República",
    summary: "Feriado Nacional.",
    month: 11,
    day: 15,
  },
  {
    id: "consciencia-negra",
    title: "Dia Nacional de Zumbi e da Consciência Negra",
    summary: "Feriado Nacional.",
    month: 11,
    day: 20,
  },
  {
    id: "natal",
    title: "Natal",
    summary: "Feriado Nacional.",
    month: 12,
    day: 25,
  },
];

interface AcademicEventDefinition {
  id: string;
  title: string;
  summary: string;
  location: string;
  month: number; // 1-12
  day: number;
  hour?: number;
  category?: "event" | "holiday";
}

// Eventos e datas comemorativas acadêmicas em seus meses específicos
const ACADEMIC_EVENTS: AcademicEventDefinition[] = [
  {
    id: "dia-do-estudante",
    title: "Dia do Estudante",
    summary: "Comemoração e atividades estudantis integradas.",
    location: "IFMA",
    month: 8,
    day: 11,
    hour: 9,
  },
  {
    id: "semana-nacional-ciencia-tecnologia",
    title: "Semana Nacional de Ciência e Tecnologia",
    summary: "Mostras científicas, palestras e oficinas acadêmicas.",
    location: "IFMA",
    month: 10,
    day: 14,
    hour: 9,
  },
  {
    id: "dia-dos-professores",
    title: "Dia dos Professores",
    summary: "Data comemorativa da comunidade escolar e recesso acadêmico.",
    location: "IFMA",
    month: 10,
    day: 15,
    hour: 8,
  },
  {
    id: "formacao-inclusiva",
    title:
      "I Ciclo de Formação Continuada do DAI/NAPNE em Educação Especial Inclusiva: fundamentos, orientações e práticas para uma atuação inclusiva e humanizada",
    summary: "Formação e práticas para uma atuação inclusiva e humanizada.",
    location: "DAI/NAPNE · IFMA",
    month: 11,
    day: 15,
    hour: 9,
  },
  {
    id: "concurso-raizes",
    title: "Concurso Cultural “Raízes em Movimento: Palavras e Traços da Consciência Negra”",
    summary: "Concurso cultural de palavras e artes visuais.",
    location: "IFMA",
    month: 11,
    day: 21,
    hour: 14,
  },
  {
    id: "semana-informatica",
    title: "SEMANA DE INFORMÁTICA 2026 - CAMPUS PORTO FRANCO",
    summary: "Tecnologia, informática e comunidade acadêmica.",
    location: "Campus Porto Franco",
    month: 11,
    day: 22,
    hour: 8,
  },
  {
    id: "oficina-projetos",
    title: "Oficina de elaboração de projetos PIBIC e PIBIT IFMA",
    summary: "Oficina para elaboração de projetos de pesquisa.",
    location: "IFMA",
    month: 11,
    day: 29,
    hour: 14,
  },
  {
    id: "workshop-informatica",
    title: "VII Workshop de Informática - Tecnologia, inovação e Segurança para o Futuro",
    summary: "Tecnologia, inovação e segurança.",
    location: "IFMA",
    month: 11,
    day: 29,
    hour: 9,
  },
  {
    id: "edifica",
    title: "VII EDIFICA - Projetos de Impacto: Responsabilidade Ambiental e Viabilidade de Obras",
    summary: "Projetos de impacto e responsabilidade ambiental.",
    location: "IFMA",
    month: 11,
    day: 30,
    hour: 9,
  },
];

function buildDateString(year: number, month: number, day: number, hour = 9): string {
  const monthStr = String(month).padStart(2, "0");
  const dayStr = String(day).padStart(2, "0");
  const hourStr = String(hour).padStart(2, "0");
  return `${year}-${monthStr}-${dayStr}T${hourStr}:00:00`;
}

/**
 * Retorna os feriados e eventos aplicáveis ao mês e ano passados como parâmetro.
 * Garante que feriados e eventos só apareçam estritamente em suas datas corretas.
 */
export function createCalendarEntries(targetDate: Date): CalendarEntry[] {
  const targetYear = targetDate.getFullYear();
  const targetMonth = targetDate.getMonth() + 1; // 1 a 12

  const holidaysInMonth: CalendarEntry[] = NATIONAL_HOLIDAYS.filter(
    (h) => h.month === targetMonth,
  ).map((h) => ({
    id: `holiday-${h.id}-${targetYear}`,
    title: h.title,
    summary: h.summary,
    location: h.location ?? "Brasil",
    starts_at: buildDateString(targetYear, h.month, h.day, 8),
    category: "holiday",
  }));

  const eventsInMonth: CalendarEntry[] = ACADEMIC_EVENTS.filter(
    (e) => e.month === targetMonth,
  ).map((e) => ({
    id: `event-${e.id}-${targetYear}`,
    title: e.title,
    summary: e.summary,
    location: e.location,
    starts_at: buildDateString(targetYear, e.month, e.day, e.hour ?? 9),
    category: e.category ?? "event",
  }));

  return [...holidaysInMonth, ...eventsInMonth];
}
