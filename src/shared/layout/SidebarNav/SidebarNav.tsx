import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Home,
  Newspaper,
  CalendarDays,
  Briefcase,
  Users,
  MessageSquare,
  Shield,
  LogOut,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/shared/lib";

const navItems = [
  { to: "/", label: "Início", icon: Home },
  { to: "/noticias", label: "Notícias", icon: Newspaper },
  { to: "/eventos", label: "Eventos", icon: CalendarDays },
  { to: "/oportunidades", label: "Oportunidades", icon: Briefcase },
  { to: "/comunidades", label: "Comunidades", icon: Users },
  { to: "/mensagens", label: "Mensagens", icon: MessageSquare },
] as const;

export function SidebarNav({
  collapsed = false,
  onNavigate,
  user,
  isStaff = false,
  onSignOut,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  user?: { id: string } | null;
  isStaff?: boolean;
  onSignOut?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    if (onSignOut) {
      onSignOut();
      return;
    }
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/entrar", replace: true });
  }

  return (
    <nav className="flex h-full flex-col gap-1 p-3">
      {navItems.map((item) => {
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={cn(
              collapsed && "justify-center px-0",
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}

      {user && isStaff && (
        <Link
          to="/admin"
          onClick={onNavigate}
          title={collapsed ? "Moderação" : undefined}
          className={cn(
            collapsed && "justify-center px-0",
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            pathname.startsWith("/admin")
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Shield className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Moderação</span>}
        </Link>
      )}

      {user && (
        <button
          type="button"
          onClick={() => void handleSignOut()}
          title={collapsed ? "Sair da conta" : undefined}
          className={cn(
            collapsed && "justify-center px-0",
            "mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10",
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Sair</span>}
        </button>
      )}
    </nav>
  );
}
