import { useState } from "react";
import { Search } from "lucide-react";
import { BackButton, Empty, PageHeading } from "@/shared/layout";
import { CommunityTile } from "../CommunityTile";
import { useQuery } from "@tanstack/react-query";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";
import { useAuth } from "@/features/auth";
import { Input } from "@/shared/ui/input";

export function CommunitiesListingPage() {
  const communities = useQuery(communitiesQueryOptions.list());
  const { user } = useAuth();
  const [communitySearch, setCommunitySearch] = useState("");

  const joined = (communities.data ?? []).filter((community) =>
    community.community_members.some((member) => member.user_id === user?.id),
  );
  const search = communitySearch.trim().toLocaleLowerCase("pt-BR");
  const available = (communities.data ?? []).filter(
    (community) =>
      !community.community_members.some((member) => member.user_id === user?.id) &&
      (!search ||
        `${community.name} ${community.description ?? ""}`
          .toLocaleLowerCase("pt-BR")
          .includes(search)),
  );

  return (
    <>
      <BackButton fallbackTo="/" />
      <PageHeading title="Comunidades" />
      <div className="space-y-6">
        <section className="space-y-3">
          <h2 className="text-sm font-bold">Suas comunidades</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {joined.map((community) => (
              <CommunityTile
                community={community}
                key={community.id}
                showMembershipAction={false}
              />
            ))}
            {joined.length === 0 && (
              <Empty text="Você ainda não participa de comunidades." />
            )}
          </div>
        </section>
        <section className="space-y-3 border-t border-border pt-5">
          <h2 className="text-sm font-bold">Descobrir comunidades</h2>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              aria-label="Buscar comunidades que você ainda não participa"
              placeholder="Buscar comunidades"
              value={communitySearch}
              onChange={(event) => setCommunitySearch(event.target.value)}
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {available.map((community) => (
              <CommunityTile community={community} key={community.id} />
            ))}
            {available.length === 0 && (
              <Empty
                text={
                  search
                    ? "Nenhuma comunidade encontrada."
                    : "Você já participa de todas as comunidades."
                }
              />
            )}
          </div>
        </section>
      </div>
    </>
  );
}
