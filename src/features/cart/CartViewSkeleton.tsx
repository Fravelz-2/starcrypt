export function CartViewSkeleton() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-9 w-40 rounded-lg bg-sc-bg-elevated" />
      <div className="mt-3 h-5 w-32 rounded bg-sc-bg-elevated" />
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="h-32 rounded-lg bg-sc-bg-elevated" />
          <div className="h-32 rounded-lg bg-sc-bg-elevated" />
        </div>
        <div className="h-48 rounded-lg bg-sc-bg-elevated" />
      </div>
    </div>
  );
}
