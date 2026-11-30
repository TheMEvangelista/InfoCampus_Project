import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useCreatePostMutation } from "@/features/posts/api/posts.queries";
import { isSafeHttpUrl } from "@/shared/lib";
import type { UploadedMedia } from "./usePostMediaUpload";

interface UseComposerPublishParams {
  userId?: string;
  communityId?: string;
  disabled?: boolean;
  uploadBusy: boolean;
  uploadedImage: UploadedMedia | null;
  imageUrl: string;
  onSuccess: () => void;
}

export function useComposerPublish({
  userId,
  communityId,
  disabled = false,
  uploadBusy,
  uploadedImage,
  imageUrl,
  onSuccess,
}: UseComposerPublishParams) {
  const [text, setText] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [linksOpen, setLinksOpen] = useState(false);
  const [destinationOpen, setDestinationOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const createPostMutation = useCreatePostMutation();

  function addLink() {
    if (links.length >= 10) {
      toast.error("Adicione no máximo 10 links por publicação.");
      return;
    }
    setLinks((current) => [...current, ""]);
    setLinksOpen(true);
  }

  function updateLink(index: number, value: string) {
    setLinks((current) =>
      current.map((link, currentIndex) => (currentIndex === index ? value : link)),
    );
  }

  function removeLink(index: number) {
    setLinks((current) => current.filter((_, i) => i !== index));
  }

  function validateAndSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId) {
      toast.error("Entre na sua conta para publicar.");
      return;
    }
    if (disabled) {
      toast.error("Participe da comunidade para publicar.");
      return;
    }
    if (!text.trim()) {
      toast.error("Escreva sua publicação.");
      return;
    }
    if (uploadBusy) {
      toast.error("Aguarde o fim do envio da imagem.");
      return;
    }
    if (!uploadedImage && imageUrl.trim() && !isSafeHttpUrl(imageUrl)) {
      toast.error("Link de imagem inválido", {
        description: "Use um endereço que comece com http:// ou https://.",
      });
      return;
    }
    const validLinks = links.map((link) => link.trim()).filter(Boolean);
    if (validLinks.some((link) => !isSafeHttpUrl(link))) {
      toast.error("Confira os links", {
        description: "Cada link deve começar com http:// ou https://.",
      });
      return;
    }

    if (communityId) {
      void executePublish(communityId, validLinks);
    } else {
      setDestinationOpen(true);
    }
  }

  function executePublish(
    destinationId: string | null,
    validLinks = links.map((link) => link.trim()).filter(Boolean),
  ) {
    if (!userId) return;
    setBusy(true);

    const effectiveImageUrl = uploadedImage?.url || (imageUrl.trim() ? imageUrl.trim() : null);

    createPostMutation.mutate(
      {
        author_id: userId,
        community_id: destinationId,
        content: text.trim(),
        image_url: effectiveImageUrl,
        link_urls: validLinks,
        comments_enabled: true,
      },
      {
        onSuccess: () => {
          setBusy(false);
          setText("");
          setLinks([]);
          setLinksOpen(false);
          setDestinationOpen(false);
          onSuccess();
          toast.success("Publicação criada!");
        },
        onError: (error) => {
          setBusy(false);
          toast.error(error.message);
        },
      },
    );
  }

  return {
    text,
    setText,
    links,
    linksOpen,
    setLinksOpen,
    destinationOpen,
    setDestinationOpen,
    busy,
    addLink,
    updateLink,
    removeLink,
    validateAndSubmit,
    executePublish,
  };
}
