interface BlogStatsCardsProps {
  stats: { totalBlogs: number; publishedBlogs: number; draftBlogs: number; totalViews: number };
}

export default function BlogStatsCards({ stats }: BlogStatsCardsProps) {
  const entries = [
    { label: "Articles", count: stats.totalBlogs },
    { label: "Published", count: stats.publishedBlogs },
    { label: "Drafts", count: stats.draftBlogs },
    { label: "Reads", count: stats.totalViews },
  ];
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-cream-200 bg-white lg:grid-cols-4">
      {entries.map(({ label, count }) => (
        <div key={label} className="border-cream-100 px-4 py-3 lg:border-r lg:last:border-r-0">
          <dt className="text-sm text-charcoal-600">{label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-charcoal-900">{Number(count || 0).toLocaleString("en-IN")}</dd>
        </div>
      ))}
    </dl>
  );
}
