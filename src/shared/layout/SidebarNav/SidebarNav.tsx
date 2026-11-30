import { Link, useRouterState } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { cn } from "@/shared/lib";
import { MAIN_NAV_ITEMS } from "./navItems";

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

  const visibleItems = MAIN_NAV_ITEMS.filter((item) => {
    if (item.requiresAuth && !user) return false;
    if (item.requiresStaff && !isStaff) return false;
    return true;
  });

  return (
    <nav className="flex h-full flex-col gap-1 p-3">
      {visibleItems.map((item) => {
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        const Icon = item.icon;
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
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}

      {user && (
        <button
          type="button"
          onClick={onSignOut}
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
