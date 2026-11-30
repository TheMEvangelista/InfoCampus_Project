import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { NewsArticleCard, type Article } from "@/features/articles";
import { Empty, SectionHeading } from "@/shared/layout";
import { Button } from "@/shared/ui/button";

interface HomeRecentNewsProps {
  articles: Article[];
}

export function HomeRecentNews({ articles }: HomeRecentNewsProps) {
  const displayArticles = articles.slice(0, 6);

  return (
    <section>
      <SectionHeading title="Notícias recentes" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {displayArticles.map((a) => (
          <NewsArticleCard key={a.id} article={a} />
        ))}
      </div>
      {displayArticles.length === 0 && <Empty text="Nenhuma notícia publicada ainda." />}
      <div className="mt-7 flex justify-center">
        <Button asChild className="min-w-40">
          <Link to="/noticias">
            Ver mais notícias <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
