import { Link } from "@tanstack/react-router";
import { MoreHorizontal, Pencil, MessageSquareOff, Trash2, Flag, Copy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { timeAgo, safeUrl } from "@/shared/lib";

interface PostHeaderProps {
  authorProfile?: {
    username: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
  community?: {
    name: string;
    slug: string;
  } | null;
  createdAt: string;
  isAuthor: boolean;
  commentsDisabled: boolean;
  onEdit: () => void;
  onToggleComments: () => void;
  onDelete: () => void;
  onReport: () => void;
  onCopyLink: () => void;
}

export function PostHeader({
  authorProfile,
  community,
  createdAt,
  isAuthor,
  commentsDisabled,
  onEdit,
  onToggleComments,
  onDelete,
  onReport,
  onCopyLink,
}: PostHeaderProps) {
  return (
    <div className="flex items-start gap-3">
      <Avatar className="h-10 w-10">
        <AvatarImage src={safeUrl(authorProfile?.avatar_url) ?? undefined} />
        <AvatarFallback>{authorProfile?.full_name?.charAt(0) ?? "I"}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        {authorProfile?.username ? (
          <Link
            to="/perfil/$username"
            params={{ username: authorProfile.username }}
            className="text-sm font-bold hover:text-primary-deep"
          >
            {authorProfile.full_name ?? "Estudante"}
          </Link>
        ) : (
          <span className="text-sm font-bold">{authorProfile?.full_name ?? "Estudante"}</span>
        )}
        <p className="mt-0.5 text-xs text-muted-foreground">
          <span className="text-primary-deep">@{authorProfile?.username ?? "estudante"}</span> ·{" "}
          {timeAgo(createdAt)}
          {community && (
            <>
              {" "}
              · <span className="font-medium text-primary-deep">{community.name}</span>
            </>
          )}
        </p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Mais opções">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {isAuthor ? (
            <>
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil /> Editar
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onToggleComments}>
                <MessageSquareOff />{" "}
                {commentsDisabled ? "Ativar comentários" : "Desativar comentários"}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onDelete} className="text-destructive">
                <Trash2 /> Excluir
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem onSelect={onReport}>
              <Flag /> Denunciar
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={onCopyLink}>
            <Copy /> Copiar link
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
