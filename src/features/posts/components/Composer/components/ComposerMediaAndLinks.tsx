import type { ChangeEvent } from "react";
import { ImagePlus, Link2, Trash2, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import type { UploadedMedia } from "../functions/usePostMediaUpload";

interface ComposerMediaAndLinksProps {
  imageOpen: boolean;
  imageUrl: string;
  onImageUrlChange: (url: string) => void;
  uploadedImage: UploadedMedia | null;
  onDiscardUploadedImage: () => void;
  linksOpen: boolean;
  links: string[];
  onUpdateLink: (index: number, val: string) => void;
  onRemoveLink: (index: number) => void;
}

export function ComposerMediaAndLinks({
  imageOpen,
  imageUrl,
  onImageUrlChange,
  uploadedImage,
  onDiscardUploadedImage,
  linksOpen,
  links,
  onUpdateLink,
  onRemoveLink,
}: ComposerMediaAndLinksProps) {
  return (
    <>
      {imageOpen && !uploadedImage && (
        <Input
          aria-label="Link da imagem"
          type="url"
          value={imageUrl}
          onChange={(e) => onImageUrlChange(e.target.value)}
          placeholder="Cole o link da imagem"
          className="mt-3"
        />
      )}

      {uploadedImage && (
        <div className="mt-3 flex items-center gap-3 rounded-md border border-border px-3 py-2">
          <ImagePlus className="h-4 w-4 text-primary-deep" />
          <span className="min-w-0 flex-1 truncate text-xs font-semibold">
            {uploadedImage.name} · {(uploadedImage.size / 1024 / 1024).toFixed(1)} MB
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remover imagem"
            onClick={onDiscardUploadedImage}
          >
            <Trash2 />
          </Button>
        </div>
      )}

      {linksOpen &&
        links.map((link, index) => (
          <div className="mt-3 flex gap-2" key={index}>
            <Input
              aria-label={`Link ${index + 1}`}
              type="url"
              value={link}
              onChange={(e: ChangeEvent<HTMLInputElement>) => onUpdateLink(index, e.target.value)}
              placeholder="https://..."
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remover link ${index + 1}`}
              onClick={() => onRemoveLink(index)}
            >
              <X />
            </Button>
          </div>
        ))}
    </>
  );
}
