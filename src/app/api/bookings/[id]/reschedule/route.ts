import { withApi, parseBody, ok } from "@/server/http/api";
import { requireUser } from "@/server/auth/session";
import { rescheduleBookingSchema } from "@/server/validation";
import { rescheduleBooking, serializeBookingAdmin, serializeBookingClient } from "@/server/services/booking.service";

/**
 * POST /api/bookings/:id/reschedule — cancels the old booking (linked chain)
 * and creates a new one at the requested slot after full availability re-check.
 */
export const POST = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  const input = await parseBody(req, rescheduleBookingSchema);

  const booking = await rescheduleBooking(user, id, {
    startsAt: new Date(input.startsAt),
    staffId: input.staffId,
  });
  return ok({ booking: user.role === "ADMIN" ? serializeBookingAdmin(booking) : serializeBookingClient(booking) });
});
