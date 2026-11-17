import { useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BackButton, Empty, PageHeading } from "@/shared/layout";
import { NewsArticleCard } from "../NewsArticleCard";
import { articlesQueryOptions } from "@/features/articles/api/articles.queries";

export function NewsListingPage() {
  const articles = useQuery(articlesQueryOptions.list());
  const q = String(
    (useRouterState({ select: (s) => s.location.search }) as { q?: string }).q ?? "",
  ).toLowerCase();

  const filteredArticles = articles.data?.filter((a) =>
    `${a.title} ${a.subtitle ?? ""} ${a.tags.join(" ")}`.toLowerCase().includes(q),
  );

  return (
    <>
      <BackButton fallbackTo="/" />
      <PageHeading title="Notícias" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredArticles?.map((article) => (
          <NewsArticleCard key={article.id} article={article} />
        ))}
        {filteredArticles?.length === 0 && <Empty />}
      </div>
    </>
  );
}
