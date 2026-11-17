import { useState, SubmitEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeading, BackButton } from "@/shared/layout";
import { useAuth, useIsStaff, useProfile, LoginPrompt } from "@/features/auth";
import { isSafeHttpUrl } from "@/shared/lib";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { categoriesQueryOptions } from "@/features/articles/api/articles.queries";
import { useCreateArticleMutation } from "@/features/articles/api/articles.queries";

export function WriteArticlePage() {
  const { user } = useAuth();
  const { data: isStaff } = useIsStaff();
  const { data: ownProfile } = useProfile();
  const { data: categories } = useQuery(categoriesQueryOptions.list());
  const createArticleMutation = useCreateArticleMutation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    const form = new FormData(e.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const slug = `${title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString(36)}`;
    const cover = String(form.get("cover_url") ?? "").trim();
    if (cover && !isSafeHttpUrl(cover))
      return toast.error("Link da capa inválido", {
        description: "Use um endereço que comece com http:// ou https://.",
      });
    setBusy(true);
    createArticleMutation.mutate(
      {
        title,
        slug,
        subtitle: String(form.get("subtitle") ?? ""),
        content: String(form.get("content") ?? ""),
        cover_url: cover || null,
        category_id: String(form.get("category_id") || "") || null,
        author_id: user.id,
      },
      {
        onSuccess: () => {
          setBusy(false);
          if (isStaff) {
            toast.success("Artigo publicado!");
            navigate({ to: "/artigo/$slug", params: { slug } });
          } else {
            toast.success("Artigo enviado para revisão", {
              description: "Ele será publicado depois que a moderação aprovar.",
            });
            if (ownProfile)
              navigate({ to: "/perfil/$username", params: { username: ownProfile.username } });
            else navigate({ to: "/" });
          }
        },
        onError: (error) => {
          setBusy(false);
          toast.error(error.message);
        },
      },
    );
  }

  return (
    <>
      <BackButton fallbackTo="/" />
      <PageHeading title="Escrever artigo" />
      {!user ? (
        <LoginPrompt />
      ) : (
        <form onSubmit={submit} className="max-w-2xl space-y-4">
          <div>
            <Label htmlFor="title">Título</Label>
            <Input id="title" name="title" required />
          </div>
          <div>
            <Label htmlFor="subtitle">Subtítulo</Label>
            <Input id="subtitle" name="subtitle" />
          </div>
          <div>
            <Label htmlFor="cover_url">Imagem de capa (link)</Label>
            <Input id="cover_url" name="cover_url" type="url" />
          </div>
          <div>
            <Label htmlFor="category_id">Categoria</Label>
            <select
              id="category_id"
              name="category_id"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Selecione uma categoria</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="content">Conteúdo</Label>
            <Textarea id="content" name="content" className="min-h-64" required />
          </div>
          <Button type="submit" disabled={busy}>
            {busy ? "Enviando..." : isStaff ? "Publicar artigo" : "Enviar para revisão"}
          </Button>
        </form>
      )}
    </>
  );
}
