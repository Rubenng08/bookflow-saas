/**
 * Idempotent seed for the demo business "Estudio Vitalis".
 *
 * Runs only when the database has no ADMIN user (safe to re-run).
 * Force a full re-seed with: npm run db:reset
 *
 * Demo credentials (also documented in README.md):
 *   Admin:  admin@vitalis.test  / Admin#2026
 *   Client: laura@cliente.test  / Cliente#2026  (also carlos, marta, jorge, sofia)
 */
import { hash } from "bcryptjs";
import { zonedTimeToUtc, dateStrInZone, dateStrPlusDays, weekdayOfDateStr, minutesOfDay } from "../src/lib/time";
import { generateReference } from "../src/lib/refs";
import { loadEnvFile } from "../src/lib/load-env";

// DATABASE_URL must be in process.env BEFORE the Prisma client is created
// (see src/lib/load-env.ts for the rationale).
loadEnvFile();

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();
const TZ = "Europe/Madrid";
const now = new Date();
const today = dateStrInZone(now, TZ);

const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

/* ------------------------------------------------------------------ */
/* Static catalogues                                                   */
/* ------------------------------------------------------------------ */

const STAFF = [
  { key: "ana", name: "Ana Ruiz", title: "Fisioterapeuta", color: "#0d9488" },
  { key: "marcos", name: "Marcos Vega", title: "Fisioterapeuta", color: "#4f46e5" },
  { key: "lucia", name: "Lucía Ferrer", title: "Masajista y esteticista", color: "#be185d" },
] as const;

// [dayOfWeek (0=Sun), start, end]
const SCHEDULES: Record<string, [number, string, string][]> = {
  ana: [
    ...week(1), ...week(2), ...week(3), ...week(4), ...week(5),
    [6, "10:00", "14:00"],
  ],
  marcos: [...week(1), ...week(2), ...week(3), ...week(4), ...week(5)],
  lucia: [
    ...week(2), ...week(3), ...week(4), ...week(5),
    [6, "10:00", "14:00"],
  ],
};
function week(dow: number): [number, string, string][] {
  return [
    [dow, "09:30", "13:30"],
    [dow, "16:00", "20:00"],
  ];
}

const SERVICES = [
  { key: "valoracion", name: "Valoración de fisioterapia", description: "Primera consulta con evaluación completa, diagnóstico y plan de tratamiento personalizado.", duration: 45, buffer: 10, price: 4500, policy: "DEPOSIT", deposit: 1500, color: "#0d9488" },
  { key: "fisio", name: "Sesión de fisioterapia", description: "Sesión de tratamiento con terapia manual, ejercicios y pautas de recuperación.", duration: 60, buffer: 10, price: 5000, policy: "NONE", deposit: null, color: "#0f766e" },
  { key: "masaje_dep", name: "Masaje deportivo", description: "Masaje profundo orientado a la recuperación muscular y la prevención de lesiones.", duration: 60, buffer: 5, price: 5500, policy: "DEPOSIT", deposit: 2000, color: "#4f46e5" },
  { key: "masaje_rel", name: "Masaje relajante", description: "Masaje corporal completo con aceites esenciales para reducir tensión y estrés.", duration: 45, buffer: 5, price: 4000, policy: "NONE", deposit: null, color: "#be185d" },
  { key: "puncion", name: "Punción seca", description: "Técnica de agujas para tratar puntos gatillo miofasciales y liberar tensiones.", duration: 30, buffer: 15, price: 3500, policy: "DEPOSIT", deposit: 1000, color: "#b45309" },
  { key: "online", name: "Seguimiento online (videollamada)", description: "Consulta de seguimiento por videollamada para revisar evolución y ajustar pautas.", duration: 30, buffer: 0, price: 2500, policy: "FULL", deposit: null, color: "#0369a1" },
] as const;

const USERS = [
  { email: "admin@vitalis.test", name: "Elena Ibáñez", phone: "+34 600 111 222", role: "ADMIN", password: "Admin#2026", internalNotes: null },
  { email: "laura@cliente.test", name: "Laura Gil", phone: "+34 611 222 333", role: "CLIENT", password: "Cliente#2026", internalNotes: "Prefiere citas por la mañana. Sensibilidad lumbar." },
  { email: "carlos@cliente.test", name: "Carlos Nieto", phone: "+34 622 333 444", role: "CLIENT", password: "Cliente#2026", internalNotes: "Corre media maratón. Interesado en masaje deportivo mensual." },
  { email: "marta@cliente.test", name: "Marta Sotelo", phone: "+34 633 444 555", role: "CLIENT", password: "Cliente#2026", internalNotes: "" },
  { email: "jorge@cliente.test", name: "Jorge Vidal", phone: "+34 644 555 666", role: "CLIENT", password: "Cliente#2026", internalNotes: "Alérgico a aceites con mentol." },
  { email: "sofia@cliente.test", name: "Sofía Romero", phone: "+34 655 666 777", role: "CLIENT", password: "Cliente#2026", internalNotes: "" },
] as const;

/* ------------------------------------------------------------------ */
/* Booking plan                                                        */
/* ------------------------------------------------------------------ */

type PaymentSpec = "PAID" | "PENDING" | "REFUNDED" | null;

interface BookingSpec {
  dayOffset: number; // relative to today (Europe/Madrid)
  time: string; // wall-clock "HH:MM"
  staff: string;
  service: string;
  client: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW" | "AUTO"; // AUTO: COMPLETED if already past, CONFIRMED otherwise
  payment: PaymentSpec;
  cancelReason?: string;
  rescheduleLink?: "source" | "target";
  notes?: string;
}

const BOOKINGS: BookingSpec[] = [
  // ---- past 3 weeks: history with varied outcomes ----
  { dayOffset: -21, time: "10:00", staff: "ana", service: "valoracion", client: "laura", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -20, time: "17:30", staff: "ana", service: "fisio", client: "carlos", status: "COMPLETED", payment: null },
  { dayOffset: -19, time: "11:00", staff: "lucia", service: "masaje_rel", client: "marta", status: "COMPLETED", payment: null },
  { dayOffset: -18, time: "10:30", staff: "marcos", service: "puncion", client: "jorge", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -17, time: "18:00", staff: "ana", service: "masaje_dep", client: "sofia", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -16, time: "12:00", staff: "marcos", service: "valoracion", client: "carlos", status: "NO_SHOW", payment: "PAID" },
  { dayOffset: -15, time: "09:45", staff: "lucia", service: "masaje_dep", client: "laura", status: "CANCELLED", payment: "PENDING", cancelReason: "Cancelada por el cliente" },
  { dayOffset: -14, time: "16:15", staff: "ana", service: "fisio", client: "marta", status: "COMPLETED", payment: null },
  { dayOffset: -13, time: "10:45", staff: "marcos", service: "valoracion", client: "sofia", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -12, time: "19:00", staff: "lucia", service: "masaje_rel", client: "jorge", status: "COMPLETED", payment: null },
  { dayOffset: -11, time: "11:30", staff: "ana", service: "puncion", client: "laura", status: "COMPLETED", payment: "PAID", notes: "Molestia en trapecio derecho." },
  { dayOffset: -10, time: "17:00", staff: "marcos", service: "fisio", client: "carlos", status: "COMPLETED", payment: null },
  { dayOffset: -9, time: "10:15", staff: "lucia", service: "masaje_dep", client: "marta", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -8, time: "18:30", staff: "ana", service: "valoracion", client: "sofia", status: "CANCELLED", payment: "REFUNDED", cancelReason: "Cancelada por el negocio (indisposición del profesional)" },
  { dayOffset: -7, time: "12:15", staff: "marcos", service: "fisio", client: "jorge", status: "COMPLETED", payment: null },
  { dayOffset: -6, time: "10:00", staff: "ana", service: "masaje_dep", client: "laura", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -5, time: "16:45", staff: "lucia", service: "valoracion", client: "carlos", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -4, time: "11:15", staff: "ana", service: "fisio", client: "sofia", status: "COMPLETED", payment: null },
  { dayOffset: -3, time: "17:15", staff: "marcos", service: "masaje_rel", client: "marta", status: "COMPLETED", payment: null },
  { dayOffset: -2, time: "10:30", staff: "lucia", service: "masaje_dep", client: "jorge", status: "COMPLETED", payment: "PAID" },
  { dayOffset: -1, time: "18:30", staff: "ana", service: "fisio", client: "laura", status: "COMPLETED", payment: null },

  // ---- today ----
  { dayOffset: 0, time: "09:45", staff: "ana", service: "fisio", client: "laura", status: "AUTO", payment: null },
  { dayOffset: 0, time: "11:00", staff: "marcos", service: "valoracion", client: "marta", status: "AUTO", payment: "PAID" },
  { dayOffset: 0, time: "12:30", staff: "lucia", service: "masaje_rel", client: "sofia", status: "AUTO", payment: null },
  { dayOffset: 0, time: "16:30", staff: "ana", service: "masaje_dep", client: "carlos", status: "AUTO", payment: "PAID" },
  { dayOffset: 0, time: "18:00", staff: "marcos", service: "puncion", client: "jorge", status: "PENDING", payment: "PENDING", notes: "Confirmar zona a tratar al llegar." },

  // ---- upcoming days ----
  { dayOffset: 1, time: "10:30", staff: "ana", service: "fisio", client: "laura", status: "CONFIRMED", payment: null },
  { dayOffset: 1, time: "11:45", staff: "marcos", service: "valoracion", client: "jorge", status: "PENDING", payment: "PENDING" },
  { dayOffset: 1, time: "17:00", staff: "lucia", service: "masaje_dep", client: "sofia", status: "CONFIRMED", payment: "PAID" },
  { dayOffset: 2, time: "09:30", staff: "ana", service: "puncion", client: "marta", status: "CONFIRMED", payment: "PAID" },
  { dayOffset: 2, time: "16:15", staff: "lucia", service: "masaje_rel", client: "laura", status: "CONFIRMED", payment: null },
  // reschedule chain: cancelled source -> confirmed target
  { dayOffset: 3, time: "10:00", staff: "marcos", service: "valoracion", client: "carlos", status: "CANCELLED", payment: null, cancelReason: "Reprogramada por el cliente", rescheduleLink: "source" },
  { dayOffset: 3, time: "17:30", staff: "ana", service: "masaje_dep", client: "jorge", status: "CONFIRMED", payment: "PAID" },
  { dayOffset: 4, time: "11:30", staff: "lucia", service: "valoracion", client: "sofia", status: "CONFIRMED", payment: "PAID" },
  { dayOffset: 6, time: "16:30", staff: "marcos", service: "valoracion", client: "carlos", status: "CONFIRMED", payment: "PAID", rescheduleLink: "target" },
  { dayOffset: 6, time: "10:30", staff: "ana", service: "masaje_rel", client: "marta", status: "CONFIRMED", payment: null },
  { dayOffset: 7, time: "17:30", staff: "marcos", service: "fisio", client: "laura", status: "CONFIRMED", payment: null },
  { dayOffset: 8, time: "10:45", staff: "ana", service: "valoracion", client: "carlos", status: "PENDING", payment: "PENDING" },
  { dayOffset: 10, time: "16:00", staff: "lucia", service: "masaje_dep", client: "jorge", status: "CONFIRMED", payment: "PAID" },
  { dayOffset: 12, time: "11:00", staff: "marcos", service: "puncion", client: "sofia", status: "CONFIRMED", payment: "PAID" },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

async function uniqueReference(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const reference = generateReference("VIT");
    const exists = await prisma.booking.findUnique({ where: { reference }, select: { id: true } });
    if (!exists) return reference;
  }
  throw new Error("Could not generate a unique booking reference");
}

function dateFor(dayOffset: number, time: string): Date {
  return zonedTimeToUtc(dateStrPlusDays(today, dayOffset), minutesOfDay(time), TZ);
}

/* ------------------------------------------------------------------ */
/* Seed                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (existingAdmin) {
    console.log("[seed] database already contains an admin user, skipping (use `npm run db:reset` to force).");
    return;
  }

  console.log(`[seed] seeding demo data for ${TZ} (today = ${today}) ...`);

  // 1. Business settings (singleton)
  await prisma.businessSettings.upsert({
    where: { id: "main" },
    update: {},
    create: { id: "main", name: "Estudio Vitalis", timezone: TZ, currency: "EUR" },
  });

  // 2. Staff + weekly schedules
  const staffIds: Record<string, string> = {};
  for (const s of STAFF) {
    const created = await prisma.staff.create({ data: { name: s.name, title: s.title, color: s.color } });
    staffIds[s.key] = created.id;
    await prisma.scheduleSlot.createMany({
      data: SCHEDULES[s.key].map(([dayOfWeek, startTime, endTime]) => ({
        staffId: created.id,
        dayOfWeek,
        startTime,
        endTime,
      })),
    });
  }

  // 3. Services
  const serviceIds: Record<string, string> = {};
  for (const s of SERVICES) {
    const created = await prisma.service.create({
      data: {
        name: s.name,
        description: s.description,
        durationMinutes: s.duration,
        bufferMinutes: s.buffer,
        priceCents: s.price,
        paymentPolicy: s.policy,
        depositCents: s.deposit,
        color: s.color,
      },
    });
    serviceIds[s.key] = created.id;
  }

  // 4. Users
  const userIds: Record<string, string> = {};
  for (const u of USERS) {
    const created = await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        phone: u.phone,
        role: u.role,
        passwordHash: await hash(u.password, 12),
        internalNotes: u.internalNotes,
      },
    });
    userIds[u.email] = created.id;
  }
  const clientId = (key: string) => userIds[`${key}@cliente.test`]!;

  // 5. Time off (absences / holidays)
  const nextWed = dateStrPlusDays(today, (3 - weekdayOfDateStr(today) + 7) % 7 || 7);
  await prisma.timeOff.create({
    data: {
      staffId: staffIds.marcos,
      startsAt: zonedTimeToUtc(nextWed, 9 * 60 + 30, TZ),
      endsAt: zonedTimeToUtc(nextWed, 13 * 60 + 30, TZ),
      reason: "Formación en punción seca (mañana)",
    },
  });
  await prisma.timeOff.create({
    data: {
      staffId: null,
      startsAt: zonedTimeToUtc(dateStrPlusDays(today, 9), 0, TZ),
      endsAt: zonedTimeToUtc(dateStrPlusDays(today, 10), 0, TZ),
      reason: "Cierre por festivo local",
    },
  });

  // 6. Bookings (+ payments)
  // Overlap guard mirroring the production invariant, in case this plan
  // ever collides with a schedule change.
  const placed = new Map<string, { start: number; end: number }[]>();
  const created: { spec: BookingSpec; id: string; reference: string; startsAt: Date }[] = [];
  let seedPaymentSeq = 0;

  const scheduleOk = (staffKey: string, dateStr: string, startMin: number, blockedMin: number) => {
    const dow = weekdayOfDateStr(dateStr);
    const windows = SCHEDULES[staffKey].filter(([d]) => d === dow);
    return windows.some(([, ws, we]) => startMin >= minutesOfDay(ws) && startMin + blockedMin <= minutesOfDay(we));
  };

  for (const spec of BOOKINGS) {
    const dateStr = dateStrPlusDays(today, spec.dayOffset);
    const service = SERVICES.find((s) => s.key === spec.service)!;
    const blockedMinutes = service.duration + service.buffer;
    const startMin = minutesOfDay(spec.time);

    if (!scheduleOk(spec.staff, dateStr, startMin, blockedMinutes)) {
      console.log(`[seed] skip (outside schedule): ${dateStr} ${spec.time} ${spec.staff}/${spec.service}`);
      continue;
    }

    const startsAt = zonedTimeToUtc(dateStr, startMin, TZ);
    const endsAt = new Date(startsAt.getTime() + blockedMinutes * 60_000);
    const key = `${staffIds[spec.staff]}|${dateStr}`;
    const intervals = placed.get(key) ?? [];
    if (intervals.some((iv) => startsAt.getTime() < iv.end && iv.start < endsAt.getTime())) {
      console.log(`[seed] skip (overlap): ${dateStr} ${spec.time} ${spec.staff}/${spec.service}`);
      continue;
    }
    intervals.push({ start: startsAt.getTime(), end: endsAt.getTime() });
    placed.set(key, intervals);

    const status =
      spec.status === "AUTO"
        ? endsAt.getTime() <= now.getTime()
          ? "COMPLETED"
          : "CONFIRMED"
        : spec.status;

    const booking = await prisma.booking.create({
      data: {
        reference: await uniqueReference(),
        clientId: clientId(spec.client),
        staffId: staffIds[spec.staff],
        serviceId: serviceIds[spec.service],
        startsAt,
        endsAt,
        durationMinutes: service.duration,
        bufferMinutes: service.buffer,
        priceCents: service.price,
        depositCents: service.deposit,
        paymentPolicy: service.policy,
        status,
        paymentStatus:
          spec.payment === "PAID" ? "PAID" : spec.payment === "REFUNDED" ? "REFUNDED" : spec.payment === "PENDING" ? "PENDING" : "UNPAID",
        notes: spec.notes ?? null,
        cancelReason: spec.cancelReason ?? null,
        cancelledAt: status === "CANCELLED" ? new Date(startsAt.getTime() - 48 * 3600_000) : null,
        createdAt: new Date(startsAt.getTime() - 96 * 3600_000),
      },
    });
    created.push({ spec, id: booking.id, reference: booking.reference, startsAt });

    if (spec.payment) {
      seedPaymentSeq += 1;
      const type = service.policy === "FULL" ? "FULL" : "DEPOSIT";
      const amount = service.policy === "FULL" ? service.price : service.deposit!;
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          type,
          amountCents: amount,
          provider: "TEST",
          providerRef: `test_seed_${seedPaymentSeq}`,
          status: spec.payment,
          idempotencyKey: `seed:${booking.reference}`,
          paidAt: spec.payment === "PAID" ? new Date(startsAt.getTime() - 26 * 3600_000) : null,
          refundedAt: spec.payment === "REFUNDED" ? new Date(startsAt.getTime() - 50 * 3600_000) : null,
          createdAt: new Date(startsAt.getTime() - 96 * 3600_000),
        },
      });
    }
  }

  // 7. Reschedule chain link (the target carries the scalar FK)
  const source = created.find((c) => c.spec.rescheduleLink === "source");
  const target = created.find((c) => c.spec.rescheduleLink === "target");
  if (source && target) {
    await prisma.booking.update({ where: { id: target.id }, data: { rescheduledFromId: source.id } });
  }

  // 8. A few notification log rows (as if they had been sent)
  const byClientKey = (key: string) => created.find((c) => c.spec.client === key);
  const notifSpecs: { email: string; type: string; subject: string; body: string; booking?: ReturnType<typeof byClientKey>; dedupeKey: string; sentAt: Date }[] = [];

  const today1630 = created.find((c) => c.spec.dayOffset === 0 && c.spec.time === "16:30");
  if (today1630) {
    const sentAt = new Date(today1630.startsAt.getTime() - 24 * 3600_000);
    notifSpecs.push({
      email: "carlos@cliente.test",
      type: "BOOKING_REMINDER",
      subject: "Recordatorio: tu cita de mañana en Estudio Vitalis",
      body: `<p>Hola Carlos, te recordamos tu cita de <strong>Masaje deportivo</strong> con Ana Ruiz.</p><p>Más detalles: ${APP_URL}/booking/${today1630.reference}</p>`,
      booking: today1630,
      dedupeKey: `reminder:${today1630.id}`,
      sentAt,
    });
    notifSpecs.push({
      email: "carlos@cliente.test",
      type: "PAYMENT_RECEIVED",
      subject: "Señal recibida — Estudio Vitalis",
      body: `<p>Hemos recibido tu señal de 20,00 € para la reserva ${today1630.reference}.</p>`,
      booking: today1630,
      dedupeKey: `payment:${today1630.id}`,
      sentAt: new Date(today1630.startsAt.getTime() - 26 * 3600_000),
    });
  }
  const lauraPast = byClientKey("laura");
  if (lauraPast) {
    notifSpecs.push({
      email: "laura@cliente.test",
      type: "BOOKING_CONFIRMED",
      subject: "Reserva confirmada — Estudio Vitalis",
      body: `<p>Hola Laura, tu reserva ${lauraPast.reference} está confirmada.</p><p>Gestiona tu cita: ${APP_URL}/booking/${lauraPast.reference}</p>`,
      booking: lauraPast,
      dedupeKey: `confirmed:${lauraPast.id}`,
      sentAt: new Date(lauraPast.startsAt.getTime() - 95 * 3600_000),
    });
  }

  for (const n of notifSpecs) {
    await prisma.notification.create({
      data: {
        bookingId: n.booking?.id ?? null,
        type: n.type,
        channel: "EMAIL",
        toEmail: n.email,
        toName: "Cliente",
        subject: n.subject,
        body: n.body,
        status: "SENT",
        provider: "TEST",
        attempts: 1,
        sentAt: n.sentAt,
        dedupeKey: n.dedupeKey,
        createdAt: n.sentAt,
      },
    });
  }

  console.log(`[seed] done: ${STAFF.length} staff, ${SERVICES.length} services, ${USERS.length} users, ${created.length} bookings.`);
  console.log("[seed] login -> admin@vitalis.test / Admin#2026 | laura@cliente.test / Cliente#2026");
}

main()
  .catch((e) => {
    console.error("[seed] failed:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
