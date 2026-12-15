import { withApi, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { getDashboardMetrics } from "@/server/services/metrics.service";

/** GET /api/admin/metrics — KPIs for the admin dashboard. */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const metrics = await getDashboardMetrics();
  return ok(metrics);
});
