import { withApi, ok } from "@/server/http/api";
import { requireUser } from "@/server/auth/session";
import { getBookingForActor, serializeBookingAdmin, serializeBookingClient } from "@/server/services/booking.service";

/** GET /api/bookings/:id — owner or admin only (404/403 otherwise). */
export const GET = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  const booking = await getBookingForActor(user, id);
  return ok({ booking: user.role === "ADMIN" ? serializeBookingAdmin(booking) : serializeBookingClient(booking) });
});
