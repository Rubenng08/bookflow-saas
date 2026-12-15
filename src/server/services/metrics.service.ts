/**
 * Business metrics for the admin dashboard.
 * All ranges are computed in the business timezone (Europe/Madrid by default).
 */
import { prisma } from "@/lib/db";
import { dateStrInZone, dateStrPlusDays, weekdayOfDateStr, zonedTimeToUtc } from "@/lib/time";
import { getSettings } from "./settings.service";

function startOfWeek(dateStr: string): string {
  const dow = weekdayOfDateStr(dateStr); // 0 = Sunday
  const shift = dow === 0 ? 6 : dow - 1; // back to Monday
  return dateStrPlusDays(dateStr, -shift);
}

export async function getDashboardMetrics() {
  const settings = await getSettings();
  const tz = settings.timezone;
  const now = new Date();
  const today = dateStrInZone(now, tz);
  const monday = startOfWeek(today);
  const nextMonday = dateStrPlusDays(monday, 7);
  const monthStart = `${today.slice(0, 7)}-01`;
  const nextMonthStart = dateStrPlusDays(monthStart, 32).slice(0, 7) + "-01";
  const d30 = dateStrPlusDays(today, -30);
  const tomorrow = dateStrPlusDays(today, 1);
  const nextYearWeek = dateStrPlusDays(today, 8);

  const day = (dateStr: string) => zonedTimeToUtc(dateStr, 0, tz);
  const weekDays = Array.from({ length: 7 }, (_, i) => dateStrPlusDays(monday, i));

  const [
    appointmentsToday,
    appointmentsThisWeek,
    estimatedRevenueMonth,
    collectedMonth,
    totalLast30,
    cancelledLast30,
    remindersNext24h,
    todaySchedule,
    upcoming,
    weekCountsRaw,
    topServicesRaw,
    newClientsMonth,
  ] = await Promise.all([
    prisma.booking.count({ where: { startsAt: { gte: day(today), lt: day(tomorrow) }, status: { not: "CANCELLED" } } }),
    prisma.booking.count({ where: { startsAt: { gte: day(monday), lt: day(nextMonday) }, status: { not: "CANCELLED" } } }),
    prisma.booking.aggregate({
      _sum: { priceCents: true },
      where: { startsAt: { gte: day(monthStart), lt: day(nextMonthStart) }, status: { in: ["CONFIRMED", "COMPLETED"] } },
    }),
    prisma.payment.aggregate({ _sum: { amountCents: true }, where: { status: "PAID", paidAt: { gte: day(monthStart), lt: day(nextMonthStart) } } }),
    prisma.booking.count({ where: { startsAt: { gte: day(d30), lt: day(tomorrow) } } }),
    prisma.booking.count({ where: { startsAt: { gte: day(d30), lt: day(tomorrow) }, status: "CANCELLED" } }),
    prisma.booking.count({
      where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { gte: now, lt: day(nextYearWeek) } },
    }),
    prisma.booking.findMany({
      where: { startsAt: { gte: day(today), lt: day(tomorrow) }, status: { not: "CANCELLED" } },
      include: { client: true, service: true, staff: true },
      orderBy: { startsAt: "asc" },
      take: 30,
    }),
    prisma.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { gte: now } },
      include: { client: true, service: true, staff: true },
      orderBy: { startsAt: "asc" },
      take: 6,
    }),
    prisma.booking.groupBy({ by: ["startsAt"], where: { startsAt: { gte: day(monday), lt: day(nextMonday) }, status: { not: "CANCELLED" } }, _count: true }),
    prisma.booking.groupBy({
      by: ["serviceId"],
      where: { startsAt: { gte: day(d30), lt: day(nextYearWeek) }, status: { not: "CANCELLED" } },
      _count: true,
      orderBy: { _count: { serviceId: "desc" } },
      take: 5,
    }),
    prisma.user.count({ where: { role: "CLIENT", createdAt: { gte: day(monthStart) } } }),
  ]);

  // Map raw groupBy rows to per-weekday counts.
  const countsByDate = new Map<string, number>();
  for (const row of weekCountsRaw) {
    const key = dateStrInZone(row.startsAt, tz);
    countsByDate.set(key, (countsByDate.get(key) ?? 0) + row._count);
  }
  const weekCounts = weekDays.map((d) => ({ date: d, count: countsByDate.get(d) ?? 0 }));

  const topServiceIds = topServicesRaw.map((t) => t.serviceId);
  const services = await prisma.service.findMany({ where: { id: { in: topServiceIds } }, select: { id: true, name: true, color: true } });
  const serviceNames = new Map(services.map((s) => [s.id, s]));
  const topServices = topServicesRaw.map((t) => ({
    name: serviceNames.get(t.serviceId)?.name ?? "—",
    color: serviceNames.get(t.serviceId)?.color ?? "#0d9488",
    count: t._count,
  }));

  return {
    timezone: tz,
    currency: settings.currency,
    appointmentsToday,
    appointmentsThisWeek,
    estimatedRevenueMonthCents: estimatedRevenueMonth._sum.priceCents ?? 0,
    collectedMonthCents: collectedMonth._sum.amountCents ?? 0,
    cancellationRate: totalLast30 > 0 ? Math.round((cancelledLast30 / totalLast30) * 100) : 0,
    remindersNext24h,
    newClientsMonth,
    weekCounts,
    topServices,
    todaySchedule: todaySchedule.map((b) => ({
      id: b.id,
      reference: b.reference,
      startsAt: b.startsAt.toISOString(),
      status: b.status,
      clientName: b.client.name,
      serviceName: b.service.name,
      staffName: b.staff.name,
    })),
    upcoming: upcoming.map((b) => ({
      id: b.id,
      reference: b.reference,
      startsAt: b.startsAt.toISOString(),
      status: b.status,
      clientName: b.client.name,
      serviceName: b.service.name,
      staffName: b.staff.name,
    })),
  };
}
