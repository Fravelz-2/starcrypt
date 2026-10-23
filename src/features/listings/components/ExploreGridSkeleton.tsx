export function ExploreGridSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 animate-pulse space-y-3">
        <div className="h-9 w-64 rounded-lg bg-sc-bg-elevated" />
        <div className="h-5 w-48 rounded bg-sc-bg-elevated" />
      </div>
      <div className="mb-8 grid gap-4 rounded-lg border border-sc-border bg-sc-surface p-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-10 animate-pulse rounded-lg bg-sc-bg-elevated"
          />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border border-sc-border bg-sc-surface"
          >
            <div className="aspect-[4/3] animate-pulse bg-sc-bg-elevated" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-16 animate-pulse rounded bg-sc-bg-elevated" />
              <div className="h-5 w-full animate-pulse rounded bg-sc-bg-elevated" />
              <div className="h-4 w-24 animate-pulse rounded bg-sc-bg-elevated" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
