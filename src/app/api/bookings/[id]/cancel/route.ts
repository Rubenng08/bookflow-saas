import { withApi, parseBody, ok } from "@/server/http/api";
import { requireUser } from "@/server/auth/session";
import { cancelBookingSchema } from "@/server/validation";
import { cancelBooking, serializeBookingAdmin, serializeBookingClient } from "@/server/services/booking.service";

/** POST /api/bookings/:id/cancel — clients must respect the notice window. */
export const POST = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  const input = await parseBody(req, cancelBookingSchema).catch(() => ({ reason: undefined }));

  const booking = await cancelBooking(user, id, input);
  return ok({ booking: user.role === "ADMIN" ? serializeBookingAdmin(booking) : serializeBookingClient(booking) });
});
