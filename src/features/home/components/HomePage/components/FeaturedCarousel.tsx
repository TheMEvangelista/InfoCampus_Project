import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { articleImage, type Article } from "@/features/articles";
import type { Opportunity } from "@/features/opportunities";
import { dateLong } from "@/shared/lib";
import campusStudents from "@/assets/Images/Image-1.jpg";
import campusOpportunity from "@/assets/Images/Image-2.jpg";

export type FeaturedSlide =
  | { type: "news"; article: Article }
  | { type: "opportunity"; opportunity: Opportunity };

interface FeaturedCarouselProps {
  slides: FeaturedSlide[];
}

export function FeaturedCarousel({ slides }: FeaturedCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  function moveFeaturedCarousel(index: number) {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const nextIndex = (index + slides.length) % slides.length;
    carousel.scrollTo({ left: nextIndex * carousel.clientWidth, behavior: "smooth" });
    setFeaturedIndex(nextIndex);
  }

  if (slides.length === 0) {
    return (
      <div className="relative h-64 overflow-hidden rounded-xl sm:h-80">
        <img
          src={campusStudents}
          alt="Estudantes do campus"
          width={1280}
          height={720}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/75 to-transparent" />
        <p className="absolute bottom-5 left-5 font-bold text-white">
          Acompanhe os destaques do campus
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={carouselRef}
        onScroll={(event) => {
          const node = event.currentTarget;
          setFeaturedIndex(Math.round(node.scrollLeft / node.clientWidth));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Carrossel de destaques"
      >
        {slides.map((slide) => {
          const isNews = slide.type === "news";
          const title = isNews ? slide.article.title : slide.opportunity.title;
          const image = isNews ? articleImage(slide.article) : campusOpportunity;
          const description = isNews
            ? slide.article.subtitle || slide.article.content
            : slide.opportunity.description;
          const category = isNews
            ? (slide.article.categories?.name ?? "Notícia")
            : "Oportunidade";
          const author = isNews
            ? (slide.article.profiles?.full_name ?? "InfoCampus")
            : "InfoCampus";
          const date = isNews ? dateLong(slide.article.created_at) : "Inscrições abertas";
          const cardClass =
            "group relative block h-64 w-full shrink-0 snap-start overflow-hidden rounded-xl bg-muted text-left sm:h-80 lg:h-[25rem]";
          const cardContent = (
            <>
              <img
                src={image}
                alt=""
                width={1280}
                height={720}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">
                  {category}
                </span>
                <h3 className="mt-1 line-clamp-2 max-w-3xl text-xl font-extrabold leading-tight sm:text-2xl">
                  {title}
                </h3>
                <p className="mt-2 text-xs text-white/85">
                  {author} <span className="mx-1">·</span> {date}
                </p>
                <p className="mt-2 line-clamp-2 max-w-3xl text-xs leading-relaxed text-white/85 sm:text-sm">
                  {description}
                </p>
              </div>
            </>
          );

          return isNews ? (
            <Link
              key={`news-${slide.article.id}`}
              to="/artigo/$slug"
              params={{ slug: slide.article.slug }}
              className={cardClass}
            >
              {cardContent}
            </Link>
          ) : (
            <Link
              key={`opportunity-${slide.opportunity.id}`}
              to="/oportunidade/$id"
              params={{ id: slide.opportunity.id }}
              className={cardClass}
            >
              {cardContent}
            </Link>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => moveFeaturedCarousel(featuredIndex - 1)}
            aria-label="Destaque anterior"
            className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-foreground shadow transition hover:bg-background"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => moveFeaturedCarousel(featuredIndex + 1)}
            aria-label="Próximo destaque"
            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-foreground shadow transition hover:bg-background"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <div className="mt-3 flex justify-center gap-2" aria-label="Selecionar destaque">
            {slides.map((slide, index) => (
              <button
                key={`${slide.type}-${index}`}
                type="button"
                onClick={() => moveFeaturedCarousel(index)}
                aria-label={`Ir para destaque ${index + 1}`}
                aria-current={featuredIndex === index}
                className={`h-2.5 rounded-full transition-all ${
                  featuredIndex === index
                    ? "w-6 bg-primary"
                    : "w-2.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
