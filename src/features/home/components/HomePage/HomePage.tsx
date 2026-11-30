import { Composer } from "@/features/posts";
import { EventDetailsDialog } from "@/features/events";
import { SectionHeading } from "@/shared/layout";
import { useHomeData } from "./functions/useHomeData";
import { FeaturedCarousel } from "./components/FeaturedCarousel";
import { HomeRecentNews } from "./components/HomeRecentNews";
import { HomeCommunityFeed } from "./components/HomeCommunityFeed";
import { HomeAside } from "./components/HomeAside";

export function HomePage() {
  const {
    articles,
    communityFeedPosts,
    communityFeedFilter,
    setCommunityFeedFilter,
    communityFeedSort,
    setCommunityFeedSort,
    communityListOpen,
    setCommunityListOpen,
    favoriteCommunityIds,
    toggleFavoriteCommunity,
    joinedCommunities,
    otherCommunities,
    homepageEvents,
    featuredSlides,
    activeEvent,
    setActiveEvent,
  } = useHomeData();

  return (
    <div className="flex gap-5">
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold md:text-3xl">
            Bem-vindo ao InfoCampus <span className="text-primary">.</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            O que acontece no seu campus, em um só lugar.
          </p>
        </div>

        <Composer />

        <section>
          <SectionHeading title="Destaques" to="/noticias" />
          <FeaturedCarousel slides={featuredSlides} />
        </section>

        <HomeRecentNews articles={articles} />

        <HomeCommunityFeed
          posts={communityFeedPosts}
          filter={communityFeedFilter}
          onFilterChange={setCommunityFeedFilter}
          sort={communityFeedSort}
          onSortChange={setCommunityFeedSort}
        />
      </div>

      <aside className="hidden w-80 shrink-0 space-y-6 xl:block">
        <HomeAside
          homepageEvents={homepageEvents}
          onSelectEvent={setActiveEvent}
          communityListOpen={communityListOpen}
          onToggleCommunityList={() => setCommunityListOpen((open) => !open)}
          joinedCommunities={joinedCommunities}
          otherCommunities={otherCommunities}
          favoriteCommunityIds={favoriteCommunityIds}
          onToggleFavoriteCommunity={toggleFavoriteCommunity}
        />
      </aside>

      <EventDetailsDialog event={activeEvent} onClose={() => setActiveEvent(null)} />
    </div>
  );
}
