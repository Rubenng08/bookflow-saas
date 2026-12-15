import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { adminBookingPatchSchema } from "@/server/validation";
import { getAdminBookingDetail, updateBookingByAdmin } from "@/server/services/booking.service";

/** GET /api/admin/appointments/:id — full detail (payments, notifications, chain). */
export const GET = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const booking = await getAdminBookingDetail(id);
  return ok({ booking });
});

/** PATCH /api/admin/appointments/:id — status transitions + internal notes. */
export const PATCH = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const input = await parseBody(req, adminBookingPatchSchema);
  const booking = await updateBookingByAdmin(id, input);
  return ok({ booking });
});
