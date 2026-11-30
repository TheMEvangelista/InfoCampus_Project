import { useRef, type FormEvent } from "react";
import { Search } from "lucide-react";
import { Input } from "@/shared/ui/input";

interface AppShellSearchProps {
  term: string;
  onTermChange: (value: string) => void;
  onSubmit: () => void;
  isMobile?: boolean;
}

export function AppShellSearch({
  term,
  onTermChange,
  onSubmit,
  isMobile = false,
}: AppShellSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  if (isMobile) {
    return (
      <form
        role="search"
        className="flex gap-2 border-t border-border px-3 py-3 md:hidden"
        onSubmit={handleSubmit}
      >
        <Input
          ref={inputRef}
          autoFocus
          aria-label="Pesquisar no InfoCampus"
          maxLength={100}
          value={term}
          onChange={(e) => onTermChange(e.target.value)}
          placeholder="Buscar pessoas ou artigos..."
        />
        <button
          type="submit"
          aria-label="Pesquisar"
          className="inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-primary-foreground"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>
    );
  }

  return (
    <form
      className="relative mx-auto hidden w-full max-w-xl md:block"
      onSubmit={handleSubmit}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={term}
        onChange={(e) => onTermChange(e.target.value)}
        placeholder="Buscar pessoas, artigos ou comunidades..."
        aria-label="Buscar no InfoCampus"
        maxLength={100}
        className="rounded-full bg-muted pl-9"
      />
    </form>
  );
}
