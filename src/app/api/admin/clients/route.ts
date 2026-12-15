import { prisma } from "@/lib/db";
import { withApi, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";

/**
 * GET /api/admin/clients?q= — client files with booking history summary
 * (frequency, spend, last visit, next appointment).
 */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim();

  const users = await prisma.user.findMany({
    where: {
      role: "CLIENT",
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { email: { contains: q.toLowerCase() } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, name: true, email: true, phone: true, internalNotes: true, createdAt: true },
  });
  const userIds = users.map((u) => u.id);

  const [totalByClient, completedByClient, cancelledByClient, lastVisits, nextBookings, paidPayments] = await Promise.all([
    prisma.booking.groupBy({ by: ["clientId"], where: { clientId: { in: userIds } }, _count: true }),
    prisma.booking.groupBy({ by: ["clientId"], where: { clientId: { in: userIds }, status: "COMPLETED" }, _count: true }),
    prisma.booking.groupBy({ by: ["clientId"], where: { clientId: { in: userIds }, status: "CANCELLED" }, _count: true }),
    prisma.booking.groupBy({ by: ["clientId"], where: { clientId: { in: userIds }, status: "COMPLETED" }, _max: { startsAt: true } }),
    prisma.booking.findMany({
      where: { clientId: { in: userIds }, status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
      select: { clientId: true, startsAt: true },
      take: 500,
    }),
    prisma.payment.findMany({
      where: { status: "PAID", booking: { clientId: { in: userIds } } },
      select: { amountCents: true, booking: { select: { clientId: true } } },
    }),
  ]);

  const totalMap = new Map(totalByClient.map((r) => [r.clientId, r._count]));
  const completedMap = new Map(completedByClient.map((r) => [r.clientId, r._count]));
  const cancelledMap = new Map(cancelledByClient.map((r) => [r.clientId, r._count]));
  const lastVisitMap = new Map(lastVisits.map((r) => [r.clientId, r._max.startsAt?.toISOString() ?? null]));
  const nextMap = new Map<string, string>();
  for (const b of nextBookings) if (!nextMap.has(b.clientId)) nextMap.set(b.clientId, b.startsAt.toISOString());
  const spendMap = new Map<string, number>();
  for (const p of paidPayments) {
    const key = p.booking.clientId;
    spendMap.set(key, (spendMap.get(key) ?? 0) + p.amountCents);
  }

  const clients = users.map((u) => ({
    ...u,
    stats: {
      totalBookings: totalMap.get(u.id) ?? 0,
      completed: completedMap.get(u.id) ?? 0,
      cancelled: cancelledMap.get(u.id) ?? 0,
      lastVisit: lastVisitMap.get(u.id) ?? null,
      nextBooking: nextMap.get(u.id) ?? null,
      totalPaidCents: spendMap.get(u.id) ?? 0,
    },
  }));
  return ok({ clients });
});
