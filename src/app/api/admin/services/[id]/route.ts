import { prisma } from "@/lib/db";
import { notFound } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { serviceInputSchema } from "@/server/validation";

/** PATCH /api/admin/services/:id — edit / (de)activate. */
export const PATCH = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const input = await parseBody(req, serviceInputSchema);

  const existing = await prisma.service.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Servicio no encontrado.");

  const service = await prisma.service.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description || null,
      durationMinutes: input.durationMinutes,
      bufferMinutes: input.bufferMinutes,
      priceCents: input.priceCents,
      paymentPolicy: input.paymentPolicy,
      depositCents: input.paymentPolicy === "DEPOSIT" ? input.depositCents : null,
      color: input.color ?? undefined,
      isActive: input.isActive ?? true,
    },
  });
  return ok({ service });
});
