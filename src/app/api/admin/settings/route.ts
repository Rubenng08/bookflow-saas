import { env } from "@/lib/env";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { settingsPatchSchema } from "@/server/validation";
import { getSettings, updateSettings } from "@/server/services/settings.service";

/** GET /api/admin/settings — business configuration + runtime modes. */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const settings = await getSettings(true);
  return ok({
    settings,
    runtime: {
      paymentsMode: env.paymentsMode,
      notificationsMode: env.notificationsMode,
      appUrl: env.appUrl,
      stripeConfigured: Boolean(env.stripeSecretKey),
      resendConfigured: Boolean(env.resendApiKey),
    },
  });
});

/** PATCH /api/admin/settings — update booking policies. */
export const PATCH = withApi(async (req) => {
  await requireAdmin(req);
  const input = await parseBody(req, settingsPatchSchema);
  const settings = await updateSettings(input);
  return ok({ settings });
});
