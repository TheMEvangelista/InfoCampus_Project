import { BackButton, Empty, PageHeading } from "@/shared/layout";
import { useAuth, useIsStaff, LoginPrompt } from "@/features/auth";
import { AdminStats } from "./components/AdminStats";
import { PendingArticlesReview } from "./components/PendingArticlesReview";
import { useAdminDashboard } from "./functions/useAdminDashboard";

export function AdminPage() {
  const { user } = useAuth();
  const { data: isStaff } = useIsStaff();

  const {
    articlesCount,
    postsCount,
    communitiesCount,
    pendingArticles,
    isPendingLoading,
    isPendingError,
    reviewArticle,
  } = useAdminDashboard(Boolean(isStaff));

  return (
    <>
      <BackButton fallbackTo="/" />
      <PageHeading title="Painel admin" />
      {!user ? (
        <LoginPrompt />
      ) : isStaff ? (
        <div className="space-y-10">
          <AdminStats
            articlesCount={articlesCount}
            postsCount={postsCount}
            communitiesCount={communitiesCount}
          />
          <PendingArticlesReview
            articles={pendingArticles}
            isLoading={isPendingLoading}
            isError={isPendingError}
            onReview={reviewArticle}
          />
        </div>
      ) : (
        <Empty text="Você não tem permissão para acessar este painel." />
      )}
    </>
  );
}
