import { useState } from "react";
import { toast } from "sonner";
import { uploadPostMedia, deletePostMedia } from "../../../api/posts.api";

export interface UploadedMedia {
  path: string;
  url: string;
  name: string;
  size: number;
}

export function usePostMediaUpload(userId?: string) {
  const [uploadedImage, setUploadedImage] = useState<UploadedMedia | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageOpen, setImageOpen] = useState(false);

  async function discardUploadedImage() {
    if (uploadedImage?.path) {
      try {
        await deletePostMedia(uploadedImage.path);
      } catch {
        // Silenciosamente ignora erro de descarte de mídia antiga
      }
    }
    setUploadedImage(null);
  }

  async function uploadImage(file?: File) {
    if (!file || !userId) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Escolha uma imagem JPEG, PNG, WebP ou GIF.");
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      toast.error("Imagens podem ter até 2,5 MB.");
      return;
    }

    await discardUploadedImage();
    setImageUrl("");
    setUploadBusy(true);

    try {
      const media = await uploadPostMedia(file, userId);
      setUploadedImage(media);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      toast.error("Não foi possível enviar a imagem", { description: message });
    } finally {
      setUploadBusy(false);
    }
  }

  function resetMedia() {
    setUploadedImage(null);
    setImageUrl("");
    setImageOpen(false);
  }

  return {
    uploadedImage,
    uploadBusy,
    imageUrl,
    imageOpen,
    setImageUrl,
    setImageOpen,
    uploadImage,
    discardUploadedImage,
    resetMedia,
  };
}
