import { Heart, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface PostActionsProps {
  liked: boolean;
  likesCount: number;
  commentsCount: number;
  onLike: () => void;
  onShare: () => void;
  onToggleComments: () => void;
}

export function PostActions({
  liked,
  likesCount,
  commentsCount,
  onLike,
  onShare,
  onToggleComments,
}: PostActionsProps) {
  return (
    <div className="mt-4 flex items-center gap-1 border-t border-border pt-2 text-muted-foreground">
      <Button
        variant="ghost"
        size="sm"
        onClick={onLike}
        className={liked ? "text-secondary" : ""}
        aria-label="Curtir publicação"
      >
        <Heart className={liked ? "fill-current" : ""} />
        {likesCount}
      </Button>
      <Button variant="ghost" size="sm" onClick={onShare} aria-label="Compartilhar publicação">
        <Share2 />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggleComments}
        aria-label="Comentários"
      >
        <MessageCircle />
        {commentsCount}
      </Button>
    </div>
  );
}
