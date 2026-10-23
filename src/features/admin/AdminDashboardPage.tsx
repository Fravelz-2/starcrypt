import type { AdminMetrics } from "@/lib/admin/metrics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatFiatPrice } from "@/lib/format-price";

type AdminDashboardPageProps = {
  metrics: AdminMetrics | null;
  metricsError?: string | null;
};

export function AdminDashboardPage({ metrics, metricsError }: AdminDashboardPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Dashboard admin</h1>
      <p className="mt-2 text-sc-text-muted">Métricas de negocio en tiempo real.</p>

      {metricsError && <p className="mt-4 text-sc-negative">{metricsError}</p>}

      {metrics && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">GMV</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-sc-positive">
                {formatFiatPrice({ amount: metrics.gmv, currency: "EUR" })}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Listings activos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-sc-yellow">
                {metrics.activeListings}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Retiros pendientes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-sc-text">
                {metrics.pendingPayouts}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Disputas abiertas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-sc-negative">
                {metrics.disputedEscrows}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Vendedores pendientes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-sc-text">
                {metrics.pendingSellers}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Checkout → paid</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-sc-positive">
                {metrics.checkoutConversion.checkoutToPaidPercent == null
                  ? "—"
                  : `${metrics.checkoutConversion.checkoutToPaidPercent}%`}
              </p>
              <p className="mt-1 text-xs text-sc-text-muted">
                {metrics.checkoutConversion.paid}/{metrics.checkoutConversion.checkouts}{" "}
                checkouts
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {metrics && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Órdenes por estado</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-3">
            {Object.entries(metrics.ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between text-sm">
                <span className="text-sc-text-muted">{status}</span>
                <span className="font-semibold text-sc-text">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {!metrics && !metricsError && (
        <p className="mt-8 text-sc-text-muted">
          Configura Firebase Admin para ver métricas en vivo.
        </p>
      )}
    </div>
  );
}
