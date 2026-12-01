import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  CalendarDays,
  Home,
  Newspaper,
  Users,
} from "lucide-react";
import { cn } from "@/shared/lib";
import { SidebarNav } from "../SidebarNav";
import { useIsDesktop } from "./functions/useIsDesktop";
import { useSidebarControls } from "./functions/useSidebarControls";
import { AppShellHeader } from "./components/AppShellHeader";

const mobileNavItems = [
  { to: "/", label: "Início", icon: Home },
  { to: "/noticias", label: "Notícias", icon: Newspaper },
  { to: "/eventos", label: "Eventos", icon: CalendarDays },
  { to: "/oportunidades", label: "Vagas", icon: BriefcaseBusiness },
  { to: "/comunidades", label: "Rede", icon: Users },
] as const;

export type AppShellUser = {
  id: string;
  email?: string | null;
};

export type AppShellProfile = {
  username?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
};

export type AppShellProps = {
  children: ReactNode;
  aside?: ReactNode;
  immersive?: boolean;
  user?: AppShellUser | null;
  profile?: AppShellProfile | null;
  unreadCount?: number;
  isStaff?: boolean;
  onSearch?: (term: string) => void;
  onSignOut?: () => void;
};

export function AppShell({
  children,
  aside,
  immersive = false,
  user,
  profile,
  unreadCount = 0,
  isStaff = false,
  onSearch,
  onSignOut,
}: AppShellProps) {
  const [term, setTerm] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileSidebarTop, setMobileSidebarTop] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isDesktop = useIsDesktop();
  const isImmersive = immersive || pathname.startsWith("/mensagens");
  const { mobileOpen, collapsed, toggleSidebar, closeMobileSidebar, collapseSidebar } =
    useSidebarControls(isDesktop);

  useLayoutEffect(() => {
    if (!mobileSearchOpen) return;
    const header = headerRef.current;
    if (!header) return;
    const updateSidebarTop = () => setMobileSidebarTop(header.getBoundingClientRect().height);
    updateSidebarTop();
    const observer = new ResizeObserver(updateSidebarTop);
    observer.observe(header);
    return () => observer.disconnect();
  }, [mobileSearchOpen]);

  function handleSearchSubmit() {
    const query = term.trim();
    if (!query) return;
    if (onSearch) {
      onSearch(query);
      setMobileSearchOpen(false);
      return;
    }
    void navigate({ to: "/buscar", search: { q: query, tipo: "artigos", pagina: 1 } });
    setMobileSearchOpen(false);
  }

  function handleSignOut() {
    closeMobileSidebar();
    if (onSignOut) {
      onSignOut();
      return;
    }
    void navigate({ to: "/entrar", replace: true });
  }

  return (
    <div
      className={isImmersive ? "h-dvh overflow-hidden bg-background" : "min-h-screen bg-background"}
    >
      <AppShellHeader
        ref={headerRef}
        isDesktop={isDesktop}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleSidebar={toggleSidebar}
        searchTerm={term}
        onSearchTermChange={setTerm}
        onSearchSubmit={handleSearchSubmit}
        mobileSearchOpen={mobileSearchOpen}
        onToggleMobileSearch={() => setMobileSearchOpen((open) => !open)}
        user={user}
        profile={profile}
        unreadCount={unreadCount}
        onSignOut={handleSignOut}
      />

      <div
        className={cn(
          "mx-auto flex max-w-[1600px] gap-5 px-3",
          immersive ? "h-[calc(100dvh-4.0625rem)] py-0 pb-16 lg:pb-0" : "pt-4 pb-24 lg:pb-6",
        )}
      >
        <div
          className={cn(
            "hidden shrink-0 transition-[width] duration-500 ease-in-out motion-reduce:transition-none lg:block",
            collapsed ? "w-16" : "w-60",
          )}
        >
          <aside
            className={cn(
              "fixed top-20 bottom-4 left-[max(0.75rem,calc((100vw-1600px)/2+0.75rem))] z-20 flex flex-col overflow-hidden rounded-2xl border border-sidebar-border bg-sidebar shadow-card transition-[width] duration-500 ease-in-out motion-reduce:transition-none",
              collapsed ? "w-16" : "w-60",
            )}
          >
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <SidebarNav
                collapsed={collapsed}
                onNavigate={collapseSidebar}
                user={user}
                isStaff={isStaff}
                onSignOut={handleSignOut}
              />
            </div>
          </aside>
        </div>

        <div
          className={cn(
            "fixed inset-0 z-30 transition-visibility duration-500 motion-reduce:transition-none lg:hidden",
            mobileOpen ? "visible" : "invisible delay-500",
          )}
          aria-hidden={!mobileOpen}
        >
          <button
            className={cn(
              "absolute inset-0 bg-foreground/40 transition-opacity duration-500 ease-in-out motion-reduce:transition-none",
              mobileOpen ? "opacity-100" : "opacity-0",
            )}
            aria-label="Fechar menu"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={closeMobileSidebar}
          />
          <div
            className={cn(
              "fixed top-0 bottom-0 left-0 flex w-64 flex-col bg-sidebar shadow-card transition-transform duration-500 ease-in-out motion-reduce:transition-none",
              !mobileSearchOpen && "pt-16",
              mobileOpen ? "translate-x-0" : "-translate-x-full",
            )}
            style={mobileSearchOpen ? { top: `${mobileSidebarTop}px` } : undefined}
          >
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <SidebarNav
                onNavigate={collapseSidebar}
                user={user}
                isStaff={isStaff}
                onSignOut={handleSignOut}
              />
            </div>
          </div>
        </div>

        <main className={cn("min-w-0 flex-1", isImmersive && "h-full min-h-0")}>
          {!isImmersive && <div aria-hidden="true" className="h-18 sm:hidden" />}
          {children}
        </main>

        {aside && <aside className="hidden w-80 shrink-0 space-y-6 xl:block">{aside}</aside>}
      </div>

      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card px-2 pt-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {mobileNavItems.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 pb-1 text-[10px] ${
                active ? "font-semibold text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {!isImmersive && (
        <footer className="border-t border-border px-3 pt-6 pb-24 text-center text-xs text-muted-foreground lg:px-0 lg:pb-6">
          InfoCampus · Comunidade acadêmica do IFMA ·{" "}
          <Link to="/termos" className="underline">
            Termos de uso
          </Link>{" "}
          ·{" "}
          <Link to="/privacidade" className="underline">
            Política de privacidade
          </Link>
        </footer>
      )}
    </div>
  );
}
