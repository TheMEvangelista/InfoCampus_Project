import { createFileRoute } from "@tanstack/react-router";
import { SearchPage, normalizeKind, normalizePage, normalizeSearch } from "@/features/search";

export const Route = createFileRoute("/_layout/buscar")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: normalizeSearch(search["q"]),
    tipo: normalizeKind(search["tipo"]),
    pagina: normalizePage(search["pagina"]),
  }),
  head: () => ({
    meta: [
      { title: "Buscar — InfoCampus" },
      {
        name: "description",
        content: "Pesquise notícias, artigos, pessoas e comunidades no InfoCampus.",
      },
    ],
  }),
  component: SearchPage,
});
