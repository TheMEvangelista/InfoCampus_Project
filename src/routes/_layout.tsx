import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/shared/layout";
import { useAuth, useProfile, useIsStaff } from "@/features/auth";
import { useUnreadCount } from "@/features/notifications";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_layout")({
  component: AppLayout,
});

function AppLayout() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: isStaff } = useIsStaff();
  const { data: unreadCount = 0 } = useUnreadCount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Não foi possível sair da conta.", { description: error.message });
      return;
    }
    queryClient.clear();
    void navigate({ to: "/entrar", replace: true });
  }

  async function handleSearch(term: string) {
    const query = term.trim();
    if (!query) return;

    const exact = await supabase
      .from("profiles")
      .select("username")
      .ilike("username", query.replace(/^@/, ""))
      .maybeSingle();

    if (exact.data?.username) {
      navigate({ to: "/perfil/$username", params: { username: exact.data.username } });
      return;
    }

    navigate({ to: "/buscar", search: { q: query, tipo: "artigos", pagina: 1 } });
  }

  return (
    <AppShell
      user={user}
      profile={profile}
      unreadCount={unreadCount}
      isStaff={isStaff}
      onSearch={handleSearch}
      onSignOut={() => void handleSignOut()}
    >
      <Outlet />
    </AppShell>
  );
}
