import { ExternalLink } from "lucide-react";
import { safeUrl } from "@/shared/lib";

interface PostMediaProps {
  imageUrl?: string | null;
  linkUrls: string[];
}

export function PostMedia({ imageUrl, linkUrls }: PostMediaProps) {
  const validImageUrl = safeUrl(imageUrl);

  return (
    <>
      {validImageUrl && (
        <img
          src={validImageUrl}
          alt="Imagem da publicação"
          className="mt-3 max-h-96 w-full rounded-xl object-cover"
        />
      )}
      {linkUrls.map((link) => {
        const href = safeUrl(link);
        if (!href) return null;
        let hostname = href;
        let path = "";
        try {
          const parsed = new URL(href);
          hostname = parsed.hostname.replace(/^www\./, "");
          path = parsed.pathname === "/" ? "" : decodeURIComponent(parsed.pathname);
        } catch {
          // safeUrl already rejects malformed and non-HTTP URLs.
        }
        return (
          <a
            key={link}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex min-h-24 items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 p-3 transition-colors hover:bg-muted/60 sm:p-4"
          >
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-primary-deep">
                <ExternalLink className="h-3.5 w-3.5" />
                {hostname}
              </span>
              <span className="mt-1 block truncate text-sm font-semibold text-foreground">
                {path ? path.replaceAll("-", " ").replaceAll("/", " · ") : hostname}
              </span>
              <span className="mt-1 block truncate text-xs text-muted-foreground">{href}</span>
            </span>
            <span className="shrink-0 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground">
              Acessar link <ExternalLink className="ml-1 inline h-3 w-3" />
            </span>
          </a>
        );
      })}
    </>
  );
}
