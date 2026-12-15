import { prisma } from "@/lib/db";
import { notFound } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { clientPatchSchema } from "@/server/validation";

/** GET /api/admin/clients/:id — client file with full booking history. */
export const GET = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, phone: true, internalNotes: true, createdAt: true },
  });
  if (!user) throw notFound("Cliente no encontrado.");

  const bookings = await prisma.booking.findMany({
    where: { clientId: id },
    orderBy: { startsAt: "desc" },
    take: 30,
    include: { service: true, staff: true, payments: true },
  });

  const totalPaidCents = await prisma.payment
    .findMany({ where: { status: "PAID", booking: { clientId: id } }, select: { amountCents: true } })
    .then((rows) => rows.reduce((acc, r) => acc + r.amountCents, 0));

  return ok({
    client: user,
    stats: {
      totalBookings: await prisma.booking.count({ where: { clientId: id } }),
      completed: await prisma.booking.count({ where: { clientId: id, status: "COMPLETED" } }),
      cancelled: await prisma.booking.count({ where: { clientId: id, status: "CANCELLED" } }),
      totalPaidCents,
    },
    bookings: bookings.map((b) => ({
      id: b.id,
      reference: b.reference,
      startsAt: b.startsAt.toISOString(),
      status: b.status,
      paymentStatus: b.paymentStatus,
      priceCents: b.priceCents,
      serviceName: b.service.name,
      staffName: b.staff.name,
      paidCents: b.payments.filter((p) => p.status === "PAID").reduce((acc, p) => acc + p.amountCents, 0),
    })),
  });
});

/** PATCH /api/admin/clients/:id — update internal notes of the client file. */
export const PATCH = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const input = await parseBody(req, clientPatchSchema);
  const existing = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Cliente no encontrado.");
  const client = await prisma.user.update({
    where: { id },
    data: { internalNotes: input.internalNotes === undefined ? undefined : input.internalNotes },
    select: { id: true, name: true, email: true, phone: true, internalNotes: true },
  });
  return ok({ client });
});
