import { prisma } from "@/lib/db";
import { badRequest } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { timeOffSchema } from "@/server/validation";
import { getSettings } from "@/server/services/settings.service";
import { dayRangeUtc, dateStrInZone, dateStrPlusDays, minutesOfDay, zonedTimeToUtc } from "@/lib/time";

/** GET /api/admin/time-off — upcoming blocks (staff absences + business closures). */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const settings = await getSettings();
  const today = dateStrInZone(new Date(), settings.timezone);
  const { start } = dayRangeUtc(dateStrPlusDays(today, -30), settings.timezone);
  const blocks = await prisma.timeOff.findMany({
    where: { endsAt: { gte: start } },
    orderBy: { startsAt: "asc" },
    include: { staff: { select: { id: true, name: true } } },
  });
  return ok({ blocks });
});

/** POST /api/admin/time-off — add a holiday / absence / agenda block. */
export const POST = withApi(async (req) => {
  await requireAdmin(req);
  const input = await parseBody(req, timeOffSchema);
  const settings = await getSettings();

  let startsAt: Date;
  let endsAt: Date;
  try {
    startsAt = zonedTimeToUtc(input.date, minutesOfDay(input.startTime), settings.timezone);
    endsAt = zonedTimeToUtc(input.date, minutesOfDay(input.endTime), settings.timezone);
  } catch {
    throw badRequest("VALIDATION_ERROR", "Fecha u hora inválida.");
  }

  const block = await prisma.timeOff.create({
    data: {
      staffId: input.staffId ?? null,
      startsAt,
      endsAt,
      reason: input.reason,
    },
    include: { staff: { select: { id: true, name: true } } },
  });
  return ok({ block }, { status: 201 });
});
