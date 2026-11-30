import { Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Input } from "@/shared/ui/input";
import { safeUrl } from "@/shared/lib";
import type { MessageItem, Person } from "../../../types";

interface ConversationItem {
  id: string;
  person?: Person;
  list: MessageItem[];
  last?: MessageItem;
}

interface ConversationListProps {
  userProfile?: {
    full_name: string;
    username: string;
    avatar_url: string | null;
  } | null;
  currentUserId?: string;
  search: string;
  onSearchChange: (val: string) => void;
  isLoading: boolean;
  isError: boolean;
  visibleFriends: ConversationItem[];
  visibleOtherConversations: ConversationItem[];
  selectedId: string | null;
  favorites: string[];
  onSelectConversation: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function ConversationList({
  userProfile,
  currentUserId,
  search,
  onSearchChange,
  isLoading,
  isError,
  visibleFriends,
  visibleOtherConversations,
  selectedId,
  favorites,
  onSelectConversation,
  onToggleFavorite,
}: ConversationListProps) {
  function renderConversation(contact: ConversationItem) {
    const { id, person, list, last } = contact;
    const unread = list.some((message) => message.recipient_id === currentUserId && !message.read);
    const isSelected = selectedId === id;
    const isFav = favorites.includes(id);

    return (
      <div
        key={id}
        className={`group flex items-center gap-3 border-b border-border/70 px-4 py-3 ${
          isSelected ? "bg-primary/10" : "hover:bg-background/70"
        }`}
      >
        <button
          onClick={() => onSelectConversation(id)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <Avatar className="h-11 w-11 shrink-0">
            <AvatarImage src={safeUrl(person?.avatar_url) ?? undefined} />
            <AvatarFallback>{person?.full_name?.slice(0, 1) ?? "?"}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <strong className="truncate text-sm">{person?.full_name ?? "Estudante"}</strong>
              {last && (
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {new Date(last.created_at).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </span>
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-xs text-muted-foreground">
                {last?.content ?? "Comece uma conversa"}
              </span>
              {unread && (
                <i
                  className="h-2 w-2 shrink-0 rounded-full bg-primary"
                  aria-label="Mensagem não lida"
                />
              )}
            </span>
          </span>
        </button>
        <button
          onClick={() => onToggleFavorite(id)}
          aria-label={isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          title={isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          className="rounded-full p-1.5 text-muted-foreground hover:bg-background hover:text-primary"
        >
          <Star className={`h-4 w-4 ${isFav ? "fill-primary text-primary" : ""}`} />
        </button>
      </div>
    );
  }

  const totalVisible = visibleFriends.length + visibleOtherConversations.length;

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-5 py-5">
        <Avatar className="h-12 w-12">
          <AvatarImage src={safeUrl(userProfile?.avatar_url) ?? undefined} />
          <AvatarFallback>{userProfile?.full_name?.slice(0, 1) ?? "?"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{userProfile?.full_name ?? "Mensagens"}</p>
          <p className="truncate text-xs text-muted-foreground">
            {userProfile ? `@${userProfile.username}` : "Suas conversas"}
          </p>
        </div>
      </div>
      <div className="border-b border-border p-4">
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar amigos e conversas"
          aria-label="Buscar amigos e conversas"
          className="rounded-full bg-background"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-none">
        <div className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Amigos
        </div>
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">Carregando conversas…</p>
        ) : isError ? (
          <p className="p-4 text-sm text-destructive">Não foi possível carregar suas conversas.</p>
        ) : totalVisible === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">
            {search ? "Nenhuma conversa encontrada." : "Você ainda não tem conversas."}
          </p>
        ) : (
          <>
            {visibleFriends.map(renderConversation)}
            {visibleOtherConversations.length > 0 && (
              <>
                <div className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Outras conversas
                </div>
                {visibleOtherConversations.map(renderConversation)}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
