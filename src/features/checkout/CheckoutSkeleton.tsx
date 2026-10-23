export function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-9 w-56 rounded-lg bg-sc-bg-elevated" />
      <div className="mt-3 h-5 w-72 rounded bg-sc-bg-elevated" />
      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="h-80 rounded-lg bg-sc-bg-elevated lg:col-span-3" />
        <div className="h-48 rounded-lg bg-sc-bg-elevated lg:col-span-2" />
      </div>
    </div>
  );
}
