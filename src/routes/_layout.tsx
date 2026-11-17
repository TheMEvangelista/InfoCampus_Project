import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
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
    >
      <Outlet />
    </AppShell>
  );
}
