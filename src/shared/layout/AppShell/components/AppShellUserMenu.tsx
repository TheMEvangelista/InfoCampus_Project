import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { safeUrl } from "@/shared/lib";
import type { AppShellProfile, AppShellUser } from "../AppShell";

interface AppShellUserMenuProps {
  user?: AppShellUser | null;
  profile?: AppShellProfile | null;
  unreadCount?: number;
  onSignOut: () => void;
}

export function AppShellUserMenu({
  user,
  profile,
  unreadCount = 0,
  onSignOut,
}: AppShellUserMenuProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  if (!user) {
    return (
      <Button asChild size="sm">
        <Link to="/entrar">Entrar</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu open={profileMenuOpen} onOpenChange={setProfileMenuOpen}>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Abrir menu do perfil"
          className="group flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="h-9 w-9 ring-2 ring-transparent transition-all group-hover:ring-primary/50 group-data-[state=open]:ring-primary">
            <AvatarImage src={safeUrl(profile?.avatar_url) ?? undefined} alt="" />
            <AvatarFallback>
              {(profile?.full_name ?? "?").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <ChevronDown
            className={`mr-1 h-4 w-4 text-muted-foreground transition-all duration-200 group-hover:text-primary ${
              profileMenuOpen ? "rotate-180 text-primary" : "rotate-0"
            }`}
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 rounded-2xl p-2">
        <DropdownMenuLabel className="flex items-center gap-3 rounded-xl border border-border p-3 font-normal">
          <Avatar className="h-11 w-11">
            <AvatarImage src={safeUrl(profile?.avatar_url) ?? undefined} alt="" />
            <AvatarFallback>
              {(profile?.full_name ?? "?").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-foreground">
              {profile?.full_name ?? "Estudante"}
            </span>
            <span className="block truncate text-xs font-normal text-muted-foreground">
              @{profile?.username ?? "usuário"}
            </span>
          </span>
        </DropdownMenuLabel>
        {profile?.username && (
          <DropdownMenuItem asChild className="mt-1.5">
            <Link to="/perfil/$username" params={{ username: profile.username }}>
              <UserRound className="mr-2 h-4 w-4" /> Perfil
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className="mt-1 md:hidden">
          <Link to="/notificacoes" className="flex items-center">
            <Bell className="mr-2 h-4 w-4" /> Notificações
            {!!unreadCount && (
              <Badge className="ml-auto h-5 min-w-5 justify-center rounded-full bg-secondary px-1 text-[10px] text-secondary-foreground">
                {unreadCount}
              </Badge>
            )}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="mt-1">
          <Link to="/configuracoes">
            <Settings className="mr-2 h-4 w-4" /> Configurações
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-2" />
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            setProfileMenuOpen(false);
            onSignOut();
          }}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" /> Sair da conta
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
