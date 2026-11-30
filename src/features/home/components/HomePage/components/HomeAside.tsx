import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Settings, Star, Users } from "lucide-react";
import { SectionHeading } from "@/shared/layout";
import { dayMonth, safeUrl } from "@/shared/lib";
import {
  eventCategoryStyles,
  getEventCategory,
  type CategorizedEvent,
} from "@/features/events";
import type { Community } from "@/features/communities";

interface HomeAsideProps {
  homepageEvents: CategorizedEvent[];
  onSelectEvent: (event: CategorizedEvent) => void;
  communityListOpen: boolean;
  onToggleCommunityList: () => void;
  joinedCommunities: Community[];
  otherCommunities: Community[];
  favoriteCommunityIds: string[];
  onToggleFavoriteCommunity: (communityId: string) => void;
}

export function HomeAside({
  homepageEvents,
  onSelectEvent,
  communityListOpen,
  onToggleCommunityList,
  joinedCommunities,
  otherCommunities,
  favoriteCommunityIds,
  onToggleFavoriteCommunity,
}: HomeAsideProps) {
  return (
    <div className="space-y-5 pt-23">
      <div className="border-b border-border pb-4">
        <SectionHeading title="Próximos eventos" to="/eventos" />
        <div className="mt-3 space-y-2">
          {homepageEvents.map((event) => {
            const date = dayMonth(event.starts_at);
            const category = "category" in event ? event.category : getEventCategory(event);
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => onSelectEvent({ ...event, category })}
                className={`flex min-h-17 w-full overflow-hidden rounded-lg border text-left shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${eventCategoryStyles[category].card}`}
              >
                <div className="flex w-14 shrink-0 flex-col items-center justify-center border-r border-current/10">
                  <strong className="text-xl leading-5">{date.day}</strong>
                  <span className="mt-0.5 text-[10px] font-bold opacity-75">{date.month}</span>
                </div>
                <div className="min-w-0 self-center px-3 py-2">
                  <h3 className="line-clamp-2 text-xs font-bold leading-snug">{event.title}</h3>
                </div>
              </button>
            );
          })}
          {homepageEvents.length === 0 && (
            <p className="py-2 text-xs text-muted-foreground">Nenhum evento nessas datas.</p>
          )}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onToggleCommunityList}
            aria-expanded={communityListOpen}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            Comunidades
            {communityListOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          <Link
            to="/comunidades"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <Settings className="h-4 w-4" /> Gerenciar comunidades
          </Link>
        </div>

        {communityListOpen && (
          <div className="space-y-3">
            <div>
              <h3 className="mb-2 border-b border-border pb-2 text-xs font-semibold text-muted-foreground">
                Suas comunidades
              </h3>
              <div className="space-y-1">
                {joinedCommunities.map((community) => {
                  const isFavorite = favoriteCommunityIds.includes(community.id);
                  const coverUrl = safeUrl(community.cover_url);
                  return (
                    <div
                      key={community.id}
                      className="flex items-center gap-2 rounded-md px-1 py-1.5 hover:bg-muted/70"
                    >
                      <Link
                        to="/comunidade/$slug"
                        params={{ slug: community.slug }}
                        aria-label={`Abrir comunidade ${community.name}`}
                        className="flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft text-primary-deep">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Users className="h-5 w-5" />
                          )}
                        </span>
                        <span className="truncate text-sm font-medium">{community.name}</span>
                      </Link>
                      <button
                        type="button"
                        aria-label={
                          isFavorite
                            ? `Remover ${community.name} dos favoritos`
                            : `Adicionar ${community.name} aos favoritos`
                        }
                        aria-pressed={isFavorite}
                        onClick={() => onToggleFavoriteCommunity(community.id)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                      >
                        <Star
                          className={`h-5 w-5 ${isFavorite ? "fill-current text-primary" : ""}`}
                        />
                      </button>
                    </div>
                  );
                })}
                {joinedCommunities.length === 0 && (
                  <p className="px-1 py-2 text-xs text-muted-foreground">
                    Você ainda não participa de comunidades.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-border pt-3">
              <h3 className="mb-2 text-xs font-semibold text-muted-foreground">
                Descobrir comunidades
              </h3>
              <div className="space-y-1">
                {otherCommunities.map((community) => {
                  const coverUrl = safeUrl(community.cover_url);
                  return (
                    <div
                      key={community.id}
                      className="flex items-center gap-2 rounded-md px-1 py-1.5 hover:bg-muted/70"
                    >
                      <Link
                        to="/comunidade/$slug"
                        params={{ slug: community.slug }}
                        aria-label={`Abrir comunidade ${community.name}`}
                        className="flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft text-primary-deep">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Users className="h-5 w-5" />
                          )}
                        </span>
                        <span className="truncate text-sm font-medium">{community.name}</span>
                      </Link>
                    </div>
                  );
                })}
                {otherCommunities.length === 0 && (
                  <p className="px-1 py-2 text-xs text-muted-foreground">
                    Você já participa de todas as comunidades.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
