import { AdminAccessDenied } from "@/features/admin/components/AdminAccessDenied";
import { AdminSignInRequired } from "@/features/admin/components/AdminSignInRequired";
import { AdminDashboardPage } from "@/features/admin/AdminDashboardPage";
import { hasPermission } from "@/lib/auth/authorize";
import { fetchAdminMetrics } from "@/lib/admin/metrics";
import { getSessionUser } from "@/lib/firebase/server-auth";

export default async function AdminPage() {
  const session = await getSessionUser();
  if (!session) return <AdminSignInRequired />;
  if (
    !hasPermission(session, "metrics.view") &&
    !hasPermission(session, "admin.access")
  ) {
    return <AdminAccessDenied />;
  }

  let metrics = null;
  let metricsError: string | null = null;

  try {
    metrics = await fetchAdminMetrics();
    if (!metrics) metricsError = "Backend no configurado.";
  } catch {
    metricsError = "No se pudieron cargar las métricas.";
  }

  return <AdminDashboardPage metrics={metrics} metricsError={metricsError} />;
}
