interface AdminStatsProps {
  articlesCount?: number;
  postsCount?: number;
  communitiesCount?: number;
}

export function AdminStats({ articlesCount, postsCount, communitiesCount }: AdminStatsProps) {
  const stats = [
    { label: "Artigos", value: articlesCount },
    { label: "Publicações", value: postsCount },
    { label: "Comunidades", value: communitiesCount },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(({ label, value }) => (
        <div key={label} className="rounded-md border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-extrabold text-primary-deep">{value ?? "—"}</p>
        </div>
      ))}
    </div>
  );
}
