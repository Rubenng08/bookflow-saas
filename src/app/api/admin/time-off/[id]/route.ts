import { prisma } from "@/lib/db";
import { notFound } from "@/server/http/errors";
import { withApi, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";

/** DELETE /api/admin/time-off/:id */
export const DELETE = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const existing = await prisma.timeOff.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Bloqueo no encontrado.");
  await prisma.timeOff.delete({ where: { id } });
  return ok({ success: true });
});
