import { BOOKING_STATUSES, type BookingStatus } from "@/lib/constants";
import { dayRangeUtc, dateStrInZone, dateStrPlusDays } from "@/lib/time";
import { badRequest } from "@/server/http/errors";
import { withApi, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { adminListAppointments, serializeBookingAdmin } from "@/server/services/booking.service";
import { getSettings } from "@/server/services/settings.service";

/** GET /api/admin/appointments — filterable list (dates, status, staff, service, search). */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const url = new URL(req.url);
  const settings = await getSettings();
  const tz = settings.timezone;

  const today = dateStrInZone(new Date(), tz);
  const fromStr = url.searchParams.get("from");
  const toStr = url.searchParams.get("to");

  let from: Date | undefined;
  let to: Date | undefined;
  try {
    if (fromStr) from = dayRangeUtc(fromStr, tz).start;
    else from = dayRangeUtc(dateStrPlusDays(today, -7), tz).start;
    if (toStr) to = dayRangeUtc(dateStrPlusDays(toStr, 1), tz).start;
    else to = dayRangeUtc(dateStrPlusDays(today, 15), tz).start;
  } catch {
    throw badRequest("VALIDATION_ERROR", "Rango de fechas inválido.");
  }

  const statusParam = url.searchParams.get("status") ?? "";
  const statuses = statusParam
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter((s): s is BookingStatus => (BOOKING_STATUSES as readonly string[]).includes(s));

  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.min(100, Math.max(5, Number(url.searchParams.get("pageSize") ?? "25") || 25));

  const result = await adminListAppointments({
    from,
    to,
    statuses: statuses.length ? statuses : undefined,
    staffId: url.searchParams.get("staffId") || undefined,
    serviceId: url.searchParams.get("serviceId") || undefined,
    clientId: url.searchParams.get("clientId") || undefined,
    q: url.searchParams.get("q")?.trim() || undefined,
    page,
    pageSize,
  });

  return ok({
    items: result.items.map(serializeBookingAdmin),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    range: { from: from.toISOString(), to: to.toISOString() },
  });
});
