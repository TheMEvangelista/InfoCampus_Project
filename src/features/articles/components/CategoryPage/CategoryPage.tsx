import { ArticleCard } from "../ArticleCard";
import { BackButton, Empty, PageHeading } from "@/shared/layout";
import { useQuery } from "@tanstack/react-query";
import { articlesQueryOptions, categoriesQueryOptions } from "@/features/articles/api/articles.queries";

export function CategoryPage({ slug }: { slug: string }) {
  const articles = useQuery(articlesQueryOptions.list());
  const categories = useQuery(categoriesQueryOptions.list());
  const category = categories.data?.find((c) => c.slug === slug);
  const filtered = articles.data?.filter((a) => a.categories?.slug === slug);
  return (
    <>
      <BackButton fallbackTo="/noticias" />
      <PageHeading title={category?.name ?? "Categoria"} />
      <div className="grid gap-4 sm:grid-cols-2">
        {filtered?.map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
        {filtered?.length === 0 && <Empty />}
      </div>
    </>
  );
}
