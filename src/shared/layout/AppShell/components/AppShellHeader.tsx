import { forwardRef } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, Menu, Search, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Logo } from "../../Logo";
import { AppShellSearch } from "./AppShellSearch";
import { AppShellUserMenu } from "./AppShellUserMenu";
import type { AppShellProfile, AppShellUser } from "../AppShell";

interface AppShellHeaderProps {
  isDesktop: boolean;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleSidebar: () => void;
  searchTerm: string;
  onSearchTermChange: (val: string) => void;
  onSearchSubmit: () => void;
  mobileSearchOpen: boolean;
  onToggleMobileSearch: () => void;
  user?: AppShellUser | null;
  profile?: AppShellProfile | null;
  unreadCount?: number;
  onSignOut: () => void;
}

export const AppShellHeader = forwardRef<HTMLElement, AppShellHeaderProps>(function AppShellHeader(
  {
    isDesktop,
    collapsed,
    mobileOpen,
    onToggleSidebar,
    searchTerm,
    onSearchTermChange,
    onSearchSubmit,
    mobileSearchOpen,
    onToggleMobileSearch,
    user,
    profile,
    unreadCount = 0,
    onSignOut,
  },
  ref,
) {
  const isSidebarExpanded = isDesktop ? !collapsed : mobileOpen;

  return (
    <header
      ref={ref}
      className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur"
    >
      <div className="mx-auto grid max-w-[1600px] grid-cols-[auto_1fr] items-center gap-3 px-3 py-3 md:grid-cols-[auto_1fr_auto]">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label={isSidebarExpanded ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isSidebarExpanded}
            className="hidden lg:inline-flex lg:ml-3.5 [&_svg]:size-6 hover:bg-muted hover:text-foreground"
            onClick={onToggleSidebar}
          >
            {isSidebarExpanded ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>
        </div>

        <AppShellSearch
          term={searchTerm}
          onTermChange={onSearchTermChange}
          onSubmit={onSearchSubmit}
        />

        <div className="flex shrink-0 items-center gap-1 justify-self-end sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Abrir pesquisa"
            aria-expanded={mobileSearchOpen}
            onClick={onToggleMobileSearch}
          >
            <Search className="h-5 w-5" />
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative hidden md:inline-flex"
            aria-label="Notificações"
          >
            <Link to="/notificacoes">
              <Bell className="h-5 w-5" />
              {!!unreadCount && (
                <Badge className="absolute -top-0.5 -right-0.5 h-5 min-w-5 justify-center rounded-full bg-secondary px-1 text-[10px] text-secondary-foreground">
                  {unreadCount}
                </Badge>
              )}
            </Link>
          </Button>

          <AppShellUserMenu
            user={user}
            profile={profile}
            unreadCount={unreadCount}
            onSignOut={onSignOut}
          />
        </div>
      </div>

      {mobileSearchOpen && (
        <AppShellSearch
          term={searchTerm}
          onTermChange={onSearchTermChange}
          onSubmit={onSearchSubmit}
          isMobile
        />
      )}
    </header>
  );
});
