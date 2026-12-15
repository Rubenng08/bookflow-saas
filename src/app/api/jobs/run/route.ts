import { env } from "@/lib/env";
import { unauthorized } from "@/server/http/errors";
import { withApi, ok } from "@/server/http/api";
import { getAuthUser } from "@/server/auth/session";
import { runJobs } from "@/server/services/notification.service";

/**
 * POST/GET /api/jobs/run — background worker: due reminders + notification retries.
 *
 * Auth: `Authorization: Bearer <CRON_SECRET>` (Vercel Cron) or an admin session.
 * Schedule it with vercel.json (or any external scheduler hitting this URL).
 */
async function handle(req: Request): Promise<Response> {
  const authHeader = req.headers.get("authorization");
  if (authHeader === `Bearer ${env.cronSecret}`) {
    const summary = await runJobs();
    return ok({ jobs: "reminder-worker", ...summary });
  }
  const user = await getAuthUser();
  if (!user || user.role !== "ADMIN") throw unauthorized("No autorizado para ejecutar las tareas programadas.");
  const summary = await runJobs();
  return ok({ jobs: "reminder-worker", ...summary });
}

export const POST = withApi(handle);
export const GET = withApi(handle);
