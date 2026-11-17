import { useRouterState } from "@tanstack/react-router";
import { BackButton, Empty, PageHeading } from "@/shared/layout";
import { OpportunityTile } from "../OpportunityTile";
import { useCampusData } from "@/shared/hooks/useCampusData";

export function OpportunitiesListingPage() {
  const { opportunities } = useCampusData();
  const q = String(
    (useRouterState({ select: (s) => s.location.search }) as { q?: string }).q ?? "",
  ).toLowerCase();

  const filteredOpportunities =
    opportunities.data?.filter(
      (o) =>
        !q || `${o.title} ${o.description} ${o.type} ${o.period ?? ""}`.toLowerCase().includes(q),
    ) ?? [];

  return (
    <>
      <BackButton fallbackTo="/" />
      <PageHeading title="Oportunidades" />
      <div className="grid gap-4 md:grid-cols-2">
        {filteredOpportunities.map((o) => (
          <OpportunityTile item={o} key={o.id} />
        ))}
        {filteredOpportunities.length === 0 && <Empty text="Nenhuma oportunidade encontrada." />}
      </div>
    </>
  );
}
