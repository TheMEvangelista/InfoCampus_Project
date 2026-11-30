import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BackButton, PageHeading } from "@/shared/layout";
import { LoginPrompt, useAuth, useProfile } from "@/features/auth";
import { supabase } from "@/integrations/supabase/client";
import { useMarkMessagesAsReadMutation } from "../../api/messages.queries";
import { useMessagesData } from "./functions/useMessagesData";
import { ConversationList } from "./components/ConversationList";
import { ConversationThread } from "./components/ConversationThread";
import { MessageComposer } from "./components/MessageComposer";

export function MessagesPage() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();

  const routeSearch = useRouterState({ select: (state) => state.location.search }) as {
    para?: string;
  };

  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false);

  const {
    messages,
    people,
    friends,
    favorites,
    toggleFavorite,
    conversations,
    sortedConversations,
    peopleById,
    orderedFriends,
    friendConversations,
    otherConversations,
    isLoading,
    isError,
  } = useMessagesData(user?.id);

  const markAsReadMutation = useMarkMessagesAsReadMutation();

  // Inscrição em tempo real para novas mensagens recebidas
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`messages:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages", filter: `recipient_id=eq.${user.id}` },
        () => void queryClient.invalidateQueries({ queryKey: ["messages", user.id] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient, user]);

  // Se veio por busca / URL param (?para=...)
  useEffect(() => {
    if (!routeSearch.para) return;
    const requested = [...people, ...friends].find(
      (person) =>
        person.username.toLowerCase() === routeSearch.para!.replace(/^@/, "").toLowerCase(),
    );
    if (requested) {
      setActiveId(requested.id);
      setMobileThreadOpen(true);
    }
  }, [routeSearch.para, people, friends]);

  const selected = activeId ?? orderedFriends[0]?.id ?? sortedConversations[0]?.id ?? null;
  const currentMessages = selected ? (conversations[selected] ?? []) : [];

  // Marcar como lida
  useEffect(() => {
    if (!user || !selected) return;
    const unreadIds = (conversations[selected] ?? [])
      .filter((m) => m.recipient_id === user.id && !m.read)
      .map((m) => m.id);
    if (!unreadIds.length) return;

    markAsReadMutation.mutate({ messageIds: unreadIds, userId: user.id });
  }, [selected, user, conversations, markAsReadMutation]);

  function handleToggleFavorite(id: string) {
    const success = toggleFavorite(id);
    if (!success) {
      toast.error("Você pode favoritar apenas 3 conversas");
      return;
    }
    toast.success(
      favorites.includes(id)
        ? "Perfil removido dos favoritos."
        : "Perfil adicionado aos favoritos.",
    );
  }

  const term = search.trim().toLocaleLowerCase("pt-BR");
  const matchesSearch = (person?: { full_name: string; username: string }) =>
    !term ||
    Boolean(
      person?.full_name.toLocaleLowerCase("pt-BR").includes(term) ||
        person?.username.toLocaleLowerCase("pt-BR").includes(term),
    );

  const visibleFriends = friendConversations.filter(({ person }) => matchesSearch(person));
  const visibleOtherConversations = otherConversations.filter(({ person }) =>
    matchesSearch(person),
  );

  return (
    <div className="flex h-full min-h-0 flex-col px-1 md:px-0">
      <div className="shrink-0 pt-1 md:pt-4">
        <BackButton fallbackTo="/" />
        <div className="hidden md:block">
          <PageHeading title="Mensagens" className="mb-5 border-b border-border pb-3" />
        </div>
      </div>

      {!user ? (
        <div className="grid min-h-0 flex-1 place-items-center p-6">
          <LoginPrompt />
        </div>
      ) : (
        <main className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-hidden pb-4 md:grid-cols-[300px_minmax(0,1fr)]">
          <aside
            className={`${
              mobileThreadOpen ? "hidden md:flex" : "flex"
            } min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card`}
          >
            <ConversationList
              userProfile={profile}
              currentUserId={user.id}
              search={search}
              onSearchChange={setSearch}
              isLoading={isLoading}
              isError={isError}
              visibleFriends={visibleFriends}
              visibleOtherConversations={visibleOtherConversations}
              selectedId={selected}
              favorites={favorites}
              onSelectConversation={(id) => {
                setActiveId(id);
                setMobileThreadOpen(true);
              }}
              onToggleFavorite={handleToggleFavorite}
            />
          </aside>

          <section
            className={`${
              mobileThreadOpen ? "flex" : "hidden md:flex"
            } min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card`}
          >
            <ConversationThread
              selectedPerson={selected ? peopleById.get(selected) : undefined}
              messages={currentMessages}
              currentUserId={user.id}
              isFavorite={selected ? favorites.includes(selected) : false}
              onBackMobile={() => setMobileThreadOpen(false)}
              onToggleFavorite={() => selected && handleToggleFavorite(selected)}
            />
            <MessageComposer
              currentUserId={user.id}
              selectedId={selected}
              initialRecipient={routeSearch.para ?? ""}
              onMessageSent={(targetId) => {
                setActiveId(targetId);
                setMobileThreadOpen(true);
              }}
            />
          </section>
        </main>
      )}
    </div>
  );
}
