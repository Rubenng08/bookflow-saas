import { prisma } from "@/lib/db";
import { invalidateSettingsCache } from "@/server/services/settings.service";
import { dateStrInZone, dateStrPlusDays, weekdayOfDateStr, zonedTimeToUtc } from "@/lib/time";

/** Wipes all rows (FK-safe order) so each test starts from a blank slate. */
export async function resetDb(): Promise<void> {
  invalidateSettingsCache();
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.webhookEvent.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.booking.deleteMany(),
    prisma.timeOff.deleteMany(),
    prisma.scheduleSlot.deleteMany(),
    prisma.service.deleteMany(),
    prisma.staff.deleteMany(),
    prisma.user.deleteMany(),
    prisma.businessSettings.deleteMany(),
  ]);
}

/** Creates a deterministic business: staff, service, weekly schedule, users. */
export async function seedFixtures(opts?: { policy?: "NONE" | "DEPOSIT" | "FULL"; autoConfirm?: boolean }) {
  await prisma.businessSettings.upsert({
    where: { id: "main" },
    update: {
      slotStepMinutes: 15,
      minBookingNoticeMinutes: 0, // tests may book "now"
      cancellationNoticeMinutes: 720,
      reminderHoursBefore: 24,
      autoConfirmBookings: opts?.autoConfirm ?? true,
    },
    create: { id: "main", name: "Test Studio", timezone: "Europe/Madrid", minBookingNoticeMinutes: 0 },
  });

  const staff = await prisma.staff.create({ data: { name: "Ana Test", title: "Fisio", color: "#0d9488" } });
  const staff2 = await prisma.staff.create({ data: { name: "Marcos Test", title: "Fisio", color: "#4f46e5" } });

  // Monday..Saturday 09:00-14:00, Sunday off
  for (const day of [1, 2, 3, 4, 5, 6]) {
    await prisma.scheduleSlot.createMany({
      data: [
        { staffId: staff.id, dayOfWeek: day, startTime: "09:00", endTime: "14:00" },
        { staffId: staff2.id, dayOfWeek: day, startTime: "09:00", endTime: "14:00" },
      ],
    });
  }

  const service = await prisma.service.create({
    data: {
      name: "Sesión test",
      description: "test",
      durationMinutes: 60,
      bufferMinutes: 10,
      priceCents: 5000,
      paymentPolicy: opts?.policy ?? "NONE",
      depositCents: opts?.policy === "DEPOSIT" ? 1500 : null,
    },
  });

  const client = await prisma.user.create({
    data: { email: "client@test.dev", name: "Cliente Test", role: "CLIENT" as const, passwordHash: "x" },
  });
  const client2 = await prisma.user.create({
    data: { email: "client2@test.dev", name: "Cliente Dos", role: "CLIENT" as const, passwordHash: "x" },
  });
  const admin = await prisma.user.create({
    data: { email: "admin@test.dev", name: "Admin Test", role: "ADMIN" as const, passwordHash: "x" },
  });

  return { staff, staff2, service, client, client2, admin };
}

/** Next occurrence of a weekday at the given wall-clock time (DST-safe). */
export function nextWeekdayAt(hour: number, minute: number, weekday: number, tz = "Europe/Madrid"): Date {
  const today = dateStrInZone(new Date(), tz);
  for (let i = 1; i <= 14; i++) {
    const candidate = dateStrPlusDays(today, i);
    if (weekdayOfDateStr(candidate) === weekday) {
      return zonedTimeToUtc(candidate, hour * 60 + minute, tz);
    }
  }
  throw new Error("no matching weekday found within 14 days");
}
