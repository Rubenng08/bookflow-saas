import { badRequest } from "@/server/http/errors";
import { withApi, ok } from "@/server/http/api";
import { clientIp, enforceRateLimit } from "@/server/http/rate-limit";
import { availabilityQuerySchema } from "@/server/validation";
import { getAvailability } from "@/server/services/availability.service";

/** GET /api/availability?serviceId&date(YYYY-MM-DD)&staffId? — real free slots. */
export const GET = withApi(async (req) => {
  enforceRateLimit(`availability:${clientIp(req)}`, 60, 60_000);
  const url = new URL(req.url);
  const parsed = availabilityQuerySchema.safeParse({
    serviceId: url.searchParams.get("serviceId") ?? undefined,
    date: url.searchParams.get("date") ?? undefined,
    staffId: url.searchParams.get("staffId") ?? undefined,
  });
  if (!parsed.success) throw badRequest("VALIDATION_ERROR", "Parámetros inválidos.");
  const result = await getAvailability(parsed.data);
  return ok(result);
});
