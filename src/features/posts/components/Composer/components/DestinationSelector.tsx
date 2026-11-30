import { Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { PopoverContent } from "@/shared/ui/popover";
import { safeUrl } from "@/shared/lib";
import type { Community } from "@/features/communities/types";

interface DestinationSelectorProps {
  profileAvatarUrl?: string | null;
  profileFullName?: string | null;
  joinedCommunities: Community[];
  isLoadingCommunities: boolean;
  busy: boolean;
  onSelectDestination: (destinationId: string | null) => void;
}

export function DestinationSelector({
  profileAvatarUrl,
  profileFullName,
  joinedCommunities,
  isLoadingCommunities,
  busy,
  onSelectDestination,
}: DestinationSelectorProps) {
  return (
    <PopoverContent align="end" side="bottom" sideOffset={8} className="w-72 p-1.5">
      <div className="max-h-72 overflow-y-auto" role="menu" aria-label="Escolha onde publicar">
        <button
          type="button"
          role="menuitem"
          onClick={() => onSelectDestination(null)}
          disabled={busy}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-accent disabled:opacity-60"
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={safeUrl(profileAvatarUrl) ?? undefined} />
            <AvatarFallback>{profileFullName?.charAt(0) ?? "I"}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1 truncate font-medium">Meu perfil</span>
        </button>

        {isLoadingCommunities && (
          <p className="px-3 py-2 text-sm text-muted-foreground">Carregando comunidades...</p>
        )}

        {!isLoadingCommunities &&
          joinedCommunities.map((community) => (
            <button
              key={community.id}
              type="button"
              role="menuitem"
              onClick={() => onSelectDestination(community.id)}
              disabled={busy}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-accent disabled:opacity-60"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
                {safeUrl(community.cover_url) ? (
                  <img
                    src={safeUrl(community.cover_url)!}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Users className="h-4 w-4 text-muted-foreground" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{community.name}</span>
            </button>
          ))}

        {!isLoadingCommunities && joinedCommunities.length === 0 && (
          <p className="px-3 py-2 text-sm text-muted-foreground">
            Você ainda não participa de comunidades.
          </p>
        )}
      </div>
    </PopoverContent>
  );
}
