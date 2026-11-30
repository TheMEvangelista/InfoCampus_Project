import { ArrowLeft, Heart } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { safeUrl } from "@/shared/lib";
import type { MessageItem, Person } from "../../../types";

interface ConversationThreadProps {
  selectedPerson?: Person;
  messages: MessageItem[];
  currentUserId: string;
  isFavorite: boolean;
  onBackMobile: () => void;
  onToggleFavorite: () => void;
}

export function ConversationThread({
  selectedPerson,
  messages,
  currentUserId,
  isFavorite,
  onBackMobile,
  onToggleFavorite,
}: ConversationThreadProps) {
  return (
    <>
      <header className="flex min-h-19 items-center gap-3 border-b border-border px-4 md:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Voltar para conversas"
          onClick={onBackMobile}
        >
          <ArrowLeft />
        </Button>
        {selectedPerson ? (
          <>
            <Avatar className="h-11 w-11">
              <AvatarImage src={safeUrl(selectedPerson.avatar_url) ?? undefined} />
              <AvatarFallback>{selectedPerson.full_name?.slice(0, 1) ?? "?"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-semibold">{selectedPerson.full_name ?? "Conversa"}</h1>
              <p className="truncate text-xs text-muted-foreground">@{selectedPerson.username}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={isFavorite ? "Remover perfil dos favoritos" : "Favoritar perfil"}
              title={isFavorite ? "Remover dos favoritos" : "Favoritar perfil"}
              onClick={onToggleFavorite}
            >
              <Heart
                className={`h-5 w-5 ${
                  isFavorite ? "fill-primary text-primary" : "text-muted-foreground"
                }`}
              />
            </Button>
          </>
        ) : (
          <div className="min-w-0 flex-1">
            <h1 className="font-semibold">Nova conversa</h1>
            <p className="text-xs text-muted-foreground">
              Envie uma mensagem para alguém do campus
            </p>
          </div>
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 scrollbar-none md:px-8 md:py-6">
        {messages.map((message) => {
          const mine = message.sender_id === currentUserId;
          return (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}
            >
              {!mine && (
                <Avatar className="mb-1 h-7 w-7 shrink-0">
                  <AvatarImage src={safeUrl(selectedPerson?.avatar_url) ?? undefined} />
                  <AvatarFallback>{selectedPerson?.full_name?.slice(0, 1) ?? "?"}</AvatarFallback>
                </Avatar>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-sm md:max-w-[70%] ${
                  mine
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-muted text-foreground"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                <p
                  className={`mt-1 text-right text-[10px] ${
                    mine ? "opacity-70" : "text-muted-foreground"
                  }`}
                >
                  {new Date(message.created_at).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
