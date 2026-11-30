import type { ComponentType } from "react";
import {
  Home,
  Newspaper,
  CalendarDays,
  Briefcase,
  Users,
  MessageSquare,
  Shield,
  type LucideProps,
} from "lucide-react";

export interface NavItemConfig {
  to: string;
  label: string;
  icon: ComponentType<LucideProps>;
  requiresStaff?: boolean;
  requiresAuth?: boolean;
}

export const MAIN_NAV_ITEMS: readonly NavItemConfig[] = [
  { to: "/", label: "Início", icon: Home },
  { to: "/noticias", label: "Notícias", icon: Newspaper },
  { to: "/eventos", label: "Eventos", icon: CalendarDays },
  { to: "/oportunidades", label: "Oportunidades", icon: Briefcase },
  { to: "/comunidades", label: "Comunidades", icon: Users },
  { to: "/mensagens", label: "Mensagens", icon: MessageSquare },
  { to: "/admin", label: "Moderação", icon: Shield, requiresStaff: true, requiresAuth: true },
] as const;
