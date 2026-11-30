import type { FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

export interface CommentData {
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  profiles: { full_name: string; username: string } | null;
}

interface PostCommentsProps {
  comment: string;
  onCommentChange: (val: string) => void;
  onSubmitComment: (e: FormEvent) => void;
  busy: boolean;
  commentsData?: CommentData[];
}

export function PostComments({
  comment,
  onCommentChange,
  onSubmitComment,
  busy,
  commentsData,
}: PostCommentsProps) {
  return (
    <div className="mt-3 border-t border-border pt-3">
      <form onSubmit={onSubmitComment} className="flex gap-2">
        <Input
          aria-label="Seu comentário"
          value={comment}
          onChange={(e) => onCommentChange(e.target.value)}
          placeholder="Escreva um comentário..."
        />
        <Button size="icon" type="submit" disabled={busy} aria-label="Enviar comentário">
          <Send />
        </Button>
      </form>
      <div className="space-y-2 pt-3">
        {commentsData?.map((c) => (
          <p key={c.id} className="rounded-md bg-muted p-3 text-xs">
            <b>{c.profiles?.full_name ?? "Estudante"}</b> {c.content}
          </p>
        ))}
      </div>
    </div>
  );
}
