/**
 * Booking service — the transactional core of the platform.
 *
 * Anti-overlap defense in depth:
 *  Layer 1: availability engine (availability.service.ts) only offers free slots.
 *  Layer 2: EVERY mutation re-validates the slot inside a transaction:
 *           - SQLite dev: an in-process mutex serializes booking mutations
 *             and SQLite itself only allows one writer at a time.
 *           - PostgreSQL prod: SERIALIZABLE isolation (+ retry on P2034)
 *             plus the EXCLUDE constraint in prisma/postgresql/constraints.sql.
 *  Layer 3: the database rejects overlapping active bookings per staff
 *           (constraint above) even if an application bug slips through.
 * Conflicts are reported as 409 with a friendly message.
 */
import { Prisma, type Booking, type Payment } from "@prisma/client";
import { prisma, type Db } from "@/lib/db";
import { env } from "@/lib/env";
import { generateReference } from "@/lib/refs";
import { ACTIVE_BOOKING_STATUSES, BOOKING_TRANSITIONS, type BookingStatus } from "@/lib/constants";
import { intervalsOverlap } from "@/lib/time";
import { ApiError, conflict, notFound } from "@/server/http/errors";
import type { AuthUser } from "@/server/auth/session";
import { assertOwnership } from "@/server/auth/session";
import { findAvailableStaff } from "./availability.service";
import { getSettings } from "./settings.service";
import { notifyBookingEvent } from "./notification.service";

export const MAX_ADVANCE_DAYS = 90;

export type BookingWithRelations = Prisma.BookingGetPayload<{
  include: { client: true; staff: true; service: true; payments: true };
}>;

/* ------------------------------------------------------------------ */
/* Concurrency helpers                                                 */
/* ------------------------------------------------------------------ */

/** Serializes booking mutations inside this process (dev / single instance). */
let lockChain: Promise<unknown> = Promise.resolve();
export function withBookingLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = lockChain.then(fn, fn);
  lockChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

type TxOptions = { isolationLevel?: "Serializable" };

function txOptions(): TxOptions {
  // Serializable is only supported on PostgreSQL; SQLite is inherently
  // single-writer and we hold the in-process mutex above.
  return env.isSqlite ? {} : { isolationLevel: "Serializable" };
}

async function uniqueReference(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const reference = generateReference("VIT");
    const exists = await prisma.booking.findUnique({ where: { reference }, select: { id: true } });
    if (!exists) return reference;
  }
  throw new ApiError(500, "REFERENCE_COLLISION", "No se pudo generar un código de reserva.");
}

/* ------------------------------------------------------------------ */
/* Time window validation                                              */
/* ------------------------------------------------------------------ */

function assertBookableWindow(startsAt: Date, minNoticeMinutes: number): void {
  const now = Date.now();
  if (startsAt.getTime() < now + minNoticeMinutes * 60_000) {
    throw new ApiError(
      400,
      "OUT_OF_WINDOW",
      minNoticeMinutes > 0
        ? `Las reservas requieren al menos ${minNoticeMinutes} minutos de antelación.`
        : "La hora elegida ya ha pasado.",
    );
  }
  if (startsAt.getTime() > now + MAX_ADVANCE_DAYS * 24 * 3600_000) {
    throw new ApiError(400, "OUT_OF_WINDOW", `Solo se puede reservar con ${MAX_ADVANCE_DAYS} días de antelación como máximo.`);
  }
}

/* ------------------------------------------------------------------ */
/* Create                                                              */
/* ------------------------------------------------------------------ */

export interface CreateBookingResult {
  booking: BookingWithRelations;
  paymentId: string | null;
}

export async function createBooking(
  client: { id: string },
  input: { serviceId: string; startsAt: Date; staffId?: string; notes?: string },
): Promise<CreateBookingResult> {
  const service = await prisma.service.findUnique({ where: { id: input.serviceId } });
  if (!service || !service.isActive) throw notFound("Servicio no encontrado o no disponible.");

  const settings = await getSettings();
  const startsAt = input.startsAt;
  assertBookableWindow(startsAt, settings.minBookingNoticeMinutes);

  const policy = env.paymentsMode === "disabled" ? "NONE" : (service.paymentPolicy as "NONE" | "DEPOSIT" | "FULL");
  const blockedEnd = new Date(startsAt.getTime() + (service.durationMinutes + service.bufferMinutes) * 60_000);

  const { booking, paymentId } = await withBookingLock(() =>
    prisma.$transaction(async (tx) => {
      // Layer 2: exact re-validation inside the transaction.
      const staffIds = await findAvailableStaff(tx, {
        service: { id: service.id, durationMinutes: service.durationMinutes, bufferMinutes: service.bufferMinutes, isActive: true },
        startsAt,
        staffId: input.staffId,
      });
      if (staffIds.length === 0) {
        throw conflict("SLOT_UNAVAILABLE", "Ese horario acaba de ocuparse o ya no está disponible. Elige otro hueco, por favor.");
      }
      const staffId = input.staffId ?? staffIds[0]!;

      const selfOverlap = await tx.booking.findFirst({
        where: {
          clientId: client.id,
          status: { in: ACTIVE_BOOKING_STATUSES },
          startsAt: { lt: blockedEnd },
          endsAt: { gt: startsAt },
        },
        select: { reference: true },
      });
      if (selfOverlap) {
        throw conflict("CLIENT_OVERLAP", "Ya tienes otra cita en ese horario. Cancela o reprograma la otra cita primero.");
      }

      const booking = await tx.booking.create({
        data: {
          reference: await uniqueReference(),
          clientId: client.id,
          staffId,
          serviceId: service.id,
          startsAt,
          endsAt: blockedEnd,
          durationMinutes: service.durationMinutes,
          bufferMinutes: service.bufferMinutes,
          priceCents: service.priceCents,
          depositCents: service.depositCents,
          paymentPolicy: policy,
          status: policy === "NONE" && settings.autoConfirmBookings ? "CONFIRMED" : "PENDING",
          paymentStatus: policy === "NONE" ? "UNPAID" : "PENDING",
          notes: input.notes?.trim() || null,
        },
      });

      let paymentId: string | null = null;
      if (policy !== "NONE") {
        const payment = await tx.payment.create({
          data: {
            bookingId: booking.id,
            type: policy,
            amountCents: policy === "FULL" ? service.priceCents : service.depositCents!,
            provider: env.paymentsMode === "stripe" ? "STRIPE" : "TEST",
            idempotencyKey: `init:${booking.id}`,
          },
        });
        paymentId = payment.id;
      }
      return { booking, paymentId };
    }, txOptions()),
  );

  const full = await prisma.booking.findUniqueOrThrow({
    where: { id: booking.id },
    include: { client: true, staff: true, service: true, payments: true },
  });

  // Notifications are best-effort and never fail the request.
  try {
    await notifyBookingEvent(full.status === "CONFIRMED" ? "BOOKING_CONFIRMED" : "BOOKING_CREATED", full);
  } catch (e) {
    console.error("[booking] notification failed:", e);
  }

  return { booking: full, paymentId };
}

/* ------------------------------------------------------------------ */
/* Cancel / reschedule                                                 */
/* ------------------------------------------------------------------ */

async function loadBooking(id: string): Promise<BookingWithRelations> {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { client: true, staff: true, service: true, payments: true },
  });
  if (!booking) throw notFound("Reserva no encontrada.");
  return booking;
}

function assertActiveStatus(booking: BookingWithRelations): void {
  if (!ACTIVE_BOOKING_STATUSES.includes(booking.status as never)) {
    throw conflict("INVALID_STATUS", `La reserva está ${booking.status === "CANCELLED" ? "cancelada" : booking.status} y no se puede modificar.`);
  }
}

function assertCancellationNotice(booking: BookingWithRelations, cancellationNoticeMinutes: number): void {
  const leadMs = booking.startsAt.getTime() - Date.now();
  if (leadMs < cancellationNoticeMinutes * 60_000) {
    const hours = Math.round(cancellationNoticeMinutes / 60);
    throw conflict(
      "CANCELLATION_NOT_ALLOWED",
      `Las cancelaciones y cambios requieren ${hours}h de antelación. Contacta con el negocio para cambios urgentes.`,
    );
  }
}

export async function cancelBooking(
  actor: AuthUser,
  bookingId: string,
  input: { reason?: string },
): Promise<BookingWithRelations> {
  const booking = await loadBooking(bookingId);
  assertOwnership(booking.clientId, actor);
  assertActiveStatus(booking);

  const settings = await getSettings();
  const isAdmin = actor.role === "ADMIN";
  if (!isAdmin) assertCancellationNotice(booking, settings.cancellationNoticeMinutes);

  const reason = input.reason?.trim() || (isAdmin ? "Cancelada por el negocio" : "Cancelada por el cliente");
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED", cancelledAt: new Date(), cancelReason: reason },
    });
    // Abandoned deposits: mark pending checkouts as failed. Paid deposits are
    // kept (refund is an explicit admin action).
    await tx.payment.updateMany({
      where: { bookingId: booking.id, status: "PENDING" },
      data: { status: "FAILED" },
    });
    return row;
  });

  const full = await loadBooking(updated.id);
  try {
    await notifyBookingEvent("BOOKING_CANCELLED", full);
  } catch (e) {
    console.error("[booking] notification failed:", e);
  }
  return full;
}

export async function rescheduleBooking(
  actor: AuthUser,
  bookingId: string,
  input: { startsAt: Date; staffId?: string },
): Promise<BookingWithRelations> {
  const old = await loadBooking(bookingId);
  assertOwnership(old.clientId, actor);
  assertActiveStatus(old);

  const settings = await getSettings();
  if (actor.role !== "ADMIN") assertCancellationNotice(old, settings.cancellationNoticeMinutes);

  const service = await prisma.service.findUnique({ where: { id: old.serviceId } });
  if (!service || !service.isActive) throw conflict("SERVICE_INACTIVE", "El servicio ya no está disponible, elige otro al reservar de nuevo.");
  if (service.durationMinutes !== old.durationMinutes || service.bufferMinutes !== old.bufferMinutes) {
    // The service timing changed since the original booking: re-validate with
    // the CURRENT duration so the agenda stays consistent.
    old.durationMinutes = service.durationMinutes;
    old.bufferMinutes = service.bufferMinutes;
  }

  const startsAt = input.startsAt;
  assertBookableWindow(startsAt, settings.minBookingNoticeMinutes);
  const blockedEnd = new Date(startsAt.getTime() + (old.durationMinutes + old.bufferMinutes) * 60_000);

  const created = await withBookingLock(() =>
    prisma.$transaction(async (tx) => {
      const staffIds = await findAvailableStaff(tx, {
        service: { id: service.id, durationMinutes: old.durationMinutes, bufferMinutes: old.bufferMinutes, isActive: true },
        startsAt,
        staffId: input.staffId,
      });
      if (staffIds.length === 0) {
        throw conflict("SLOT_UNAVAILABLE", "Ese horario acaba de ocuparse o ya no está disponible. Elige otro hueco, por favor.");
      }
      const staffId = input.staffId ?? staffIds[0]!;

      const selfOverlap = await tx.booking.findFirst({
        where: {
          clientId: old.clientId,
          status: { in: ACTIVE_BOOKING_STATUSES },
          id: { not: old.id },
          startsAt: { lt: blockedEnd },
          endsAt: { gt: startsAt },
        },
      });
      if (selfOverlap) throw conflict("CLIENT_OVERLAP", "Ya tienes otra cita en ese horario.");

      const fresh = await tx.booking.create({
        data: {
          reference: await uniqueReference(),
          clientId: old.clientId,
          staffId,
          serviceId: old.serviceId,
          startsAt,
          endsAt: blockedEnd,
          durationMinutes: old.durationMinutes,
          bufferMinutes: old.bufferMinutes,
          priceCents: old.priceCents,
          depositCents: old.depositCents,
          paymentPolicy: old.paymentPolicy,
          status: old.status,
          paymentStatus: old.paymentStatus,
          notes: old.notes,
          rescheduledFromId: old.id,
        },
      });

      await tx.booking.update({
        where: { id: old.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelReason: actor.role === "ADMIN" ? "Reprogramada por la administración" : "Reprogramada por el cliente",
        },
      });

      // Payments (including paid deposits) follow the client to the new slot.
      await tx.payment.updateMany({ where: { bookingId: old.id }, data: { bookingId: fresh.id } });

      return fresh;
    }, txOptions()),
  );

  const full = await loadBooking(created.id);
  try {
    await notifyBookingEvent("BOOKING_RESCHEDULED", full);
  } catch (e) {
    console.error("[booking] notification failed:", e);
  }
  return full;
}

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

export async function getBookingForActor(actor: AuthUser, id: string): Promise<BookingWithRelations> {
  const booking = await loadBooking(id);
  assertOwnership(booking.clientId, actor);
  return booking;
}

export async function listClientBookings(
  clientId: string,
  scope: "upcoming" | "completed" | "cancelled",
): Promise<BookingWithRelations[]> {
  const now = new Date();
  const where =
    scope === "upcoming"
      ? { clientId, status: { in: ACTIVE_BOOKING_STATUSES }, startsAt: { gte: now } }
      : scope === "completed"
        ? { clientId, status: "COMPLETED" }
        : { clientId, status: "CANCELLED" };
  return prisma.booking.findMany({
    where,
    include: { client: true, staff: true, service: true, payments: true },
    orderBy: scope === "upcoming" ? { startsAt: "asc" } : { startsAt: "desc" },
    take: 100,
  });
}

/* ------------------------------------------------------------------ */
/* Admin operations                                                    */
/* ------------------------------------------------------------------ */

export async function updateBookingByAdmin(
  id: string,
  patch: { status?: BookingStatus; internalNotes?: string | null },
): Promise<BookingWithRelations> {
  const booking = await loadBooking(id);

  if (patch.status && patch.status !== booking.status) {
    const allowed = BOOKING_TRANSITIONS[booking.status as BookingStatus] ?? [];
    if (!allowed.includes(patch.status)) {
      throw conflict(
        "INVALID_TRANSITION",
        `No se puede pasar una reserva de ${booking.status} a ${patch.status}.`,
        { from: booking.status, to: patch.status, allowed },
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    if (patch.status) {
      await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: patch.status,
          cancelledAt: patch.status === "CANCELLED" ? new Date() : booking.cancelledAt,
          cancelReason: patch.status === "CANCELLED" ? (booking.cancelReason ?? "Cancelada por el negocio") : booking.cancelReason,
        },
      });
      if (patch.status === "CANCELLED") {
        await tx.payment.updateMany({ where: { bookingId: booking.id, status: "PENDING" }, data: { status: "FAILED" } });
      }
    }
    if (patch.internalNotes !== undefined) {
      await tx.booking.update({ where: { id: booking.id }, data: { internalNotes: patch.internalNotes } });
    }
  });

  const full = await loadBooking(booking.id);
  if (patch.status === "CONFIRMED") {
    try {
      await notifyBookingEvent("BOOKING_CONFIRMED", full);
    } catch (e) {
      console.error("[booking] notification failed:", e);
    }
  }
  if (patch.status === "CANCELLED") {
    try {
      await notifyBookingEvent("BOOKING_CANCELLED", full);
    } catch (e) {
      console.error("[booking] notification failed:", e);
    }
  }
  return full;
}

export interface AdminAppointmentFilters {
  from?: Date;
  to?: Date;
  statuses?: BookingStatus[];
  staffId?: string;
  serviceId?: string;
  clientId?: string;
  q?: string;
  page: number;
  pageSize: number;
}

export async function adminListAppointments(filters: AdminAppointmentFilters) {
  const where: Prisma.BookingWhereInput = {
    AND: [
      filters.from || filters.to
        ? {
            startsAt: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lt: filters.to } : {}),
            },
          }
        : {},
      filters.statuses?.length ? { status: { in: filters.statuses } } : {},
      filters.staffId ? { staffId: filters.staffId } : {},
      filters.serviceId ? { serviceId: filters.serviceId } : {},
      filters.clientId ? { clientId: filters.clientId } : {},
      filters.q
        ? {
            OR: [
              { reference: { contains: filters.q } },
              { client: { name: { contains: filters.q } } },
              { client: { email: { contains: filters.q.toLowerCase() } } },
            ],
          }
        : {},
    ],
  };

  const [total, items] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: { client: true, staff: true, service: true, payments: true },
      orderBy: { startsAt: "asc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
    }),
  ]);
  return { items, total, page: filters.page, pageSize: filters.pageSize };
}

export async function getAdminBookingDetail(id: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      client: true,
      staff: true,
      service: true,
      payments: { orderBy: { createdAt: "asc" } },
      notifications: { orderBy: { createdAt: "desc" }, take: 20 },
      rescheduledFrom: { select: { reference: true, startsAt: true, status: true } },
      rescheduledTo: { select: { reference: true, startsAt: true, status: true } },
    },
  });
  if (!booking) throw notFound("Reserva no encontrada.");
  return booking;
}

/* ------------------------------------------------------------------ */
/* Serializers                                                         */
/* ------------------------------------------------------------------ */

function serializePayments(payments: Payment[]) {
  return payments.map((p) => ({
    id: p.id,
    type: p.type,
    amountCents: p.amountCents,
    provider: p.provider,
    status: p.status,
    paidAt: p.paidAt?.toISOString() ?? null,
    refundedAt: p.refundedAt?.toISOString() ?? null,
    createdAt: p.createdAt.toISOString(),
  }));
}

/** Client-facing shape: no internal notes, no other clients' data. */
export function serializeBookingClient(b: BookingWithRelations) {
  return {
    id: b.id,
    reference: b.reference,
    status: b.status,
    paymentStatus: b.paymentStatus,
    startsAt: b.startsAt.toISOString(),
    endsAt: b.endsAt.toISOString(),
    durationMinutes: b.durationMinutes,
    priceCents: b.priceCents,
    depositCents: b.depositCents,
    paymentPolicy: b.paymentPolicy,
    notes: b.notes,
    cancelReason: b.cancelReason,
    cancelledAt: b.cancelledAt?.toISOString() ?? null,
    createdAt: b.createdAt.toISOString(),
    service: { id: b.service.id, name: b.service.name, color: b.service.color, durationMinutes: b.service.durationMinutes },
    staff: { id: b.staff.id, name: b.staff.name, color: b.staff.color },
    payments: serializePayments(b.payments),
  };
}

export function serializeBookingAdmin(b: BookingWithRelations) {
  return {
    ...serializeBookingClient(b),
    internalNotes: b.internalNotes,
    client: {
      id: b.client.id,
      name: b.client.name,
      email: b.client.email,
      phone: b.client.phone,
    },
    staff: { id: b.staff.id, name: b.staff.name, color: b.staff.color },
  };
}

export { loadBooking };

/** Overlap check used by tests to assert the invariant directly. */
export async function countActiveOverlaps(db: Db, staffId: string): Promise<number> {
  const rows = await db.booking.findMany({
    where: { staffId, status: { in: ACTIVE_BOOKING_STATUSES } },
    select: { startsAt: true, endsAt: true },
    orderBy: { startsAt: "asc" },
  });
  let overlaps = 0;
  for (let i = 1; i < rows.length; i++) {
    if (intervalsOverlap(rows[i - 1]!.startsAt, rows[i - 1]!.endsAt, rows[i]!.startsAt, rows[i]!.endsAt)) overlaps++;
  }
  return overlaps;
}
