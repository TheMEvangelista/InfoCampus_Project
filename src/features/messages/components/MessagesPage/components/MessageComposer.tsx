import { useState, useRef, type FormEvent } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import { findProfileByUsername } from "../../../api/messages.api";
import { useSendMessageMutation } from "../../../api/messages.queries";

interface MessageComposerProps {
  currentUserId: string;
  selectedId: string | null;
  initialRecipient?: string;
  onMessageSent: (recipientId: string) => void;
}

export function MessageComposer({
  currentUserId,
  selectedId,
  initialRecipient = "",
  onMessageSent,
}: MessageComposerProps) {
  const [recipient, setRecipient] = useState(initialRecipient);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const lastSentAt = useRef(0);

  const sendMessageMutation = useSendMessageMutation();

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = text.trim();
    if (!content) {
      toast.error("Escreva uma mensagem.");
      return;
    }
    if (content.length > 2000) {
      toast.error("A mensagem pode ter no máximo 2000 caracteres.");
      return;
    }
    if (Date.now() - lastSentAt.current < 1500) {
      toast.error("Aguarde um instante antes de enviar outra mensagem.");
      return;
    }

    setBusy(true);
    let targetId = selectedId;

    if (recipient.trim()) {
      try {
        const target = await findProfileByUsername(recipient);
        if (!target) {
          setBusy(false);
          toast.error("Usuário não encontrado.");
          return;
        }
        targetId = target.id;
      } catch {
        setBusy(false);
        toast.error("Erro ao buscar usuário.");
        return;
      }
    }

    if (!targetId || targetId === currentUserId) {
      setBusy(false);
      toast.error("Escolha uma conversa válida.");
      return;
    }

    sendMessageMutation.mutate(
      {
        sender_id: currentUserId,
        recipient_id: targetId,
        content,
      },
      {
        onSuccess: () => {
          setBusy(false);
          lastSentAt.current = Date.now();
          setText("");
          setRecipient("");
          if (targetId) onMessageSent(targetId);
        },
        onError: (error) => {
          setBusy(false);
          toast.error("Não foi possível enviar a mensagem.", { description: error.message });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSend} className="border-t border-border p-3 md:px-6 md:py-4">
      {!selectedId && (
        <Input
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
          placeholder="Iniciar conversa com @usuário"
          aria-label="Nome de usuário do destinatário"
          className="mb-3"
          required
        />
      )}
      <div className="flex items-end gap-2 rounded-2xl p-2">
        <Textarea
          aria-label="Mensagem"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Escreva uma mensagem…"
          maxLength={2000}
          required
          className="max-h-28 min-h-11 resize-none border-1 bg-background shadow-none"
        />
        <Button
          type="submit"
          size="icon"
          disabled={busy}
          aria-label="Enviar mensagem"
          className="h-11 w-11 shrink-0 rounded-full"
        >
          <Send />
        </Button>
      </div>
      <p className="mt-1 text-right text-[10px] text-muted-foreground">{text.length}/2000</p>
    </form>
  );
}
