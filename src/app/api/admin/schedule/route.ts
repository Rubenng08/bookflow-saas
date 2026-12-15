import { prisma } from "@/lib/db";
import { notFound } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { schedulePutSchema } from "@/server/validation";

/** GET /api/admin/schedule?staffId — weekly template of one professional. */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const url = new URL(req.url);
  const staffId = url.searchParams.get("staffId");
  if (!staffId) {
    // No staff filter: return the whole board grouped by staff.
    const slots = await prisma.scheduleSlot.findMany({ orderBy: [{ staffId: "asc" }, { dayOfWeek: "asc" }, { startTime: "asc" }] });
    return ok({ slots });
  }
  const slots = await prisma.scheduleSlot.findMany({ where: { staffId }, orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] });
  return ok({ slots });
});

/** PUT /api/admin/schedule — atomically replace the weekly template of a staff. */
export const PUT = withApi(async (req) => {
  await requireAdmin(req);
  const input = await parseBody(req, schedulePutSchema);

  const staff = await prisma.staff.findUnique({ where: { id: input.staffId }, select: { id: true } });
  if (!staff) throw notFound("Profesional no encontrado.");

  const slots = await prisma.$transaction(async (tx) => {
    await tx.scheduleSlot.deleteMany({ where: { staffId: input.staffId } });
    if (input.slots.length > 0) {
      await tx.scheduleSlot.createMany({
        data: input.slots.map((s) => ({
          staffId: input.staffId,
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
        })),
      });
    }
    return tx.scheduleSlot.findMany({ where: { staffId: input.staffId }, orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] });
  });
  return ok({ slots });
});
