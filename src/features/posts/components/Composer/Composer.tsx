import { useRef, useState, type DragEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ImagePlus, Link2, Send, UploadCloud } from "lucide-react";
import { useAuth, useProfile } from "@/features/auth";
import { communitiesQueryOptions } from "@/features/communities/api/communities.queries";
import { safeUrl } from "@/shared/lib";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Popover, PopoverTrigger } from "@/shared/ui/popover";
import { usePostMediaUpload } from "./functions/usePostMediaUpload";
import { useComposerPublish } from "./functions/useComposerPublish";
import { DestinationSelector } from "./components/DestinationSelector";
import { ComposerMediaAndLinks } from "./components/ComposerMediaAndLinks";

export function Composer({
  communityId,
  disabled = false,
}: {
  communityId?: string;
  disabled?: boolean;
}) {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const communities = useQuery(communitiesQueryOptions.list());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const {
    uploadedImage,
    uploadBusy,
    imageUrl,
    imageOpen,
    setImageUrl,
    setImageOpen,
    uploadImage,
    discardUploadedImage,
    resetMedia,
  } = usePostMediaUpload(user?.id);

  const {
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
  } = useComposerPublish({
    userId: user?.id,
    communityId,
    disabled,
    uploadBusy,
    uploadedImage,
    imageUrl,
    onSuccess: resetMedia,
  });

  function onFileDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    void uploadImage(event.dataTransfer.files[0]);
  }

  const joinedCommunities =
    (communities.data ?? []).filter((community) =>
      community.community_members.some((member) => member.user_id === user?.id),
    ) ?? [];

  return (
    <div className="relative">
      <form
        onSubmit={validateAndSubmit}
        className="rounded-md border border-border bg-card p-4 shadow-card"
      >
        <div className="flex gap-3">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarImage src={safeUrl(profile?.avatar_url) ?? undefined} />
            <AvatarFallback>{profile?.full_name?.charAt(0) ?? "I"}</AvatarFallback>
          </Avatar>
          <Textarea
            aria-label="Escrever publicação"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={disabled || busy}
            placeholder={
              user
                ? "O que está acontecendo no campus?"
                : "Entre para compartilhar com a comunidade..."
            }
            className="min-h-16 resize-none border-0 bg-muted/70 shadow-none focus-visible:ring-0"
          />
        </div>

        <ComposerMediaAndLinks
          imageOpen={imageOpen}
          imageUrl={imageUrl}
          onImageUrlChange={setImageUrl}
          uploadedImage={uploadedImage}
          onDiscardUploadedImage={() => void discardUploadedImage()}
          linksOpen={linksOpen}
          links={links}
          onUpdateLink={updateLink}
          onRemoveLink={removeLink}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex gap-1">
            <Button
              type="button"
              variant={imageOpen ? "secondary" : "ghost"}
              size="sm"
              disabled={uploadBusy || disabled}
              onClick={() => {
                setImageOpen((open) => !open);
                if (!imageOpen) fileInputRef.current?.click();
              }}
            >
              <ImagePlus />
              <span>Imagem</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(event) => {
                void uploadImage(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <Button
              type="button"
              variant={linksOpen ? "secondary" : "ghost"}
              size="sm"
              disabled={disabled}
              onClick={() => {
                setLinksOpen((open) => !open);
                if (!linksOpen && links.length === 0) addLink();
              }}
            >
              <Link2 />
              <span>Links</span>
            </Button>
            {linksOpen && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || links.length >= 10}
                onClick={addLink}
              >
                <Link2 />
                <span>Adicionar link</span>
              </Button>
            )}
          </div>

          {communityId ? (
            <Button type="submit" size="sm" disabled={disabled || busy || uploadBusy || !user}>
              {busy ? "Publicando..." : "Publicar"}
              <Send />
            </Button>
          ) : (
            <Popover open={destinationOpen} onOpenChange={setDestinationOpen}>
              <PopoverTrigger asChild>
                <Button type="submit" size="sm" disabled={busy || uploadBusy || !user}>
                  {busy ? "Publicando..." : "Publicar"}
                  <Send />
                </Button>
              </PopoverTrigger>
              <DestinationSelector
                profileAvatarUrl={profile?.avatar_url}
                profileFullName={profile?.full_name}
                joinedCommunities={joinedCommunities}
                isLoadingCommunities={communities.isLoading}
                busy={busy}
                onSelectDestination={(id) => void executePublish(id)}
              />
            </Popover>
          )}
        </div>

        {imageOpen && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onFileDrop}
            className={`mt-3 flex min-h-20 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground ${isDragging ? "border-primary bg-primary-soft/70" : "border-border"}`}
          >
            <UploadCloud className="mr-2 h-4 w-4" />
            Arraste uma imagem até aqui
          </div>
        )}
      </form>
    </div>
  );
}
