import { withApi, parseBody, ok } from "@/server/http/api";
import { requireUser } from "@/server/auth/session";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { createBookingSchema } from "@/server/validation";
import {
  createBooking,
  listClientBookings,
  serializeBookingClient,
  serializeBookingAdmin,
} from "@/server/services/booking.service";

/** POST /api/bookings — create a booking (409 on conflicts). */
export const POST = withApi(async (req) => {
  const user = await requireUser(req);
  enforceRateLimit(`booking:${user.id}`, 20, 60_000);
  const input = await parseBody(req, createBookingSchema);

  const result = await createBooking(user, {
    serviceId: input.serviceId,
    startsAt: new Date(input.startsAt),
    staffId: input.staffId,
    notes: input.notes,
  });

  return ok(
    {
      booking: serializeBookingClient(result.booking),
      paymentId: result.paymentId,
    },
    { status: 201 },
  );
});

/** GET /api/bookings?scope=upcoming|completed|cancelled — own bookings. */
export const GET = withApi(async (req) => {
  const user = await requireUser(req);
  const url = new URL(req.url);
  const scopeParam = url.searchParams.get("scope") ?? "upcoming";
  const scope = scopeParam === "completed" || scopeParam === "cancelled" ? scopeParam : "upcoming";

  const bookings = await listClientBookings(user.id, scope);
  return ok({ bookings: user.role === "ADMIN" ? bookings.map(serializeBookingAdmin) : bookings.map(serializeBookingClient) });
});
