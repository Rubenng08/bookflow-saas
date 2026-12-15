/**
 * Availability engine.
 *
 * A slot is truly available for (service, staff, start) when:
 *  1. start + duration + buffer fits inside one of the staff's schedule
 *     windows for that weekday (buffer must also fit inside the window),
 *  2. it does not overlap any active booking (PENDING/CONFIRMED) of that
 *     staff — those block [startsAt, endsAt] which already includes buffer,
 *  3. it does not overlap a time-off block (staff-specific or business-wide),
 *  4. it starts at least `minBookingNoticeMinutes` in the future.
 *
 * The pure function below is the single source of truth: it is used by the
 * public availability endpoint AND re-executed inside the booking creation
 * transaction (see booking.service.ts).
 */
import type { Db } from "@/lib/db";
import { prisma } from "@/lib/db";
import { ACTIVE_BOOKING_STATUSES } from "@/lib/constants";
import {
  dateStrInZone,
  dayRangeUtc,
  intervalsOverlap,
  minutesOfDay,
  weekdayOfDateStr,
  zonedTimeToUtc,
} from "@/lib/time";
import { notFound } from "@/server/http/errors";
import { getSettings } from "./settings.service";

export interface AvailabilityWindow {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface BlockedInterval {
  startsAt: Date;
  endsAt: Date;
}

/** Pure slot generator for one staff member (unit tested in tests/availability.test.ts). */
export function computeStaffStartTimes(params: {
  dateStr: string;
  timeZone: string;
  stepMinutes: number;
  minNoticeMs: number;
  now: Date;
  windows: AvailabilityWindow[];
  blocks: BlockedInterval[];
  service: { durationMinutes: number; bufferMinutes: number };
}): Date[] {
  const { dateStr, timeZone, stepMinutes, minNoticeMs, now, windows, blocks, service } = params;
  const weekday = weekdayOfDateStr(dateStr);
  const blockedMinutes = service.durationMinutes + service.bufferMinutes;
  const earliest = now.getTime() + minNoticeMs;
  const slots: number[] = [];

  for (const w of windows.filter((w) => w.dayOfWeek === weekday)) {
    const open = minutesOfDay(w.startTime);
    const close = minutesOfDay(w.endTime);
    for (let t = open; t + blockedMinutes <= close; t += stepMinutes) {
      const start = zonedTimeToUtc(dateStr, t, timeZone);
      if (start.getTime() < earliest) continue;
      const end = new Date(start.getTime() + blockedMinutes * 60_000);
      const clashes = blocks.some((b) => intervalsOverlap(start, end, b.startsAt, b.endsAt));
      if (!clashes) slots.push(start.getTime());
    }
  }
  return slots.map((ts) => new Date(ts)).sort((a, b) => a.getTime() - b.getTime());
}

interface DayContext {
  timeZone: string;
  stepMinutes: number;
  minNoticeMs: number;
  windowsByStaff: Map<string, AvailabilityWindow[]>;
  blocksByStaff: Map<string, BlockedInterval[]>;
  staffById: Map<string, { id: string; name: string }>;
}

/** Loads everything needed to compute one wall-clock day for a set of staff. */
async function loadDayContext(
  db: Db,
  args: { staffIds: string[]; dateStr: string; stepMinutes: number; minNoticeMs: number; timeZone: string },
): Promise<DayContext> {
  const { staffIds, dateStr } = args;
  const weekday = weekdayOfDateStr(dateStr);
  const { start, end } = dayRangeUtc(dateStr, args.timeZone);

  const [staff, schedules, timeOff, bookings] = await Promise.all([
    db.staff.findMany({ where: { id: { in: staffIds }, isActive: true }, select: { id: true, name: true } }),
    db.scheduleSlot.findMany({ where: { staffId: { in: staffIds }, dayOfWeek: weekday } }),
    db.timeOff.findMany({
      where: {
        OR: [{ staffId: { in: staffIds } }, { staffId: null }],
        startsAt: { lt: end },
        endsAt: { gt: start },
      },
      select: { staffId: true, startsAt: true, endsAt: true },
    }),
    db.booking.findMany({
      where: {
        staffId: { in: staffIds },
        status: { in: ACTIVE_BOOKING_STATUSES },
        startsAt: { lt: end },
        endsAt: { gt: start },
      },
      select: { staffId: true, startsAt: true, endsAt: true },
    }),
  ]);

  const windowsByStaff = new Map<string, AvailabilityWindow[]>();
  const blocksByStaff = new Map<string, BlockedInterval[]>();
  const staffById = new Map<string, { id: string; name: string }>();
  for (const s of staff) {
    staffById.set(s.id, s);
    windowsByStaff.set(s.id, []);
    blocksByStaff.set(s.id, []);
  }
  for (const slot of schedules) {
    windowsByStaff.get(slot.staffId)?.push({ dayOfWeek: slot.dayOfWeek, startTime: slot.startTime, endTime: slot.endTime });
  }
  for (const b of bookings) {
    blocksByStaff.get(b.staffId)?.push({ startsAt: b.startsAt, endsAt: b.endsAt });
  }
  for (const t of timeOff) {
    // Business-wide blocks apply to everyone; staff-specific only to them.
    const targets = t.staffId ? [t.staffId] : staffIds;
    for (const id of targets) blocksByStaff.get(id)?.push({ startsAt: t.startsAt, endsAt: t.endsAt });
  }

  return {
    timeZone: args.timeZone,
    stepMinutes: args.stepMinutes,
    minNoticeMs: args.minNoticeMs,
    windowsByStaff,
    blocksByStaff,
    staffById,
  };
}

export interface AvailabilitySlot {
  startsAt: string;
  staff: { id: string; name: string }[];
}

/** GET /api/availability?serviceId&date&staffId? */
export async function getAvailability(args: {
  serviceId: string;
  date: string;
  staffId?: string;
}): Promise<{ date: string; timezone: string; serviceId: string; slots: AvailabilitySlot[] }> {
  const service = await prisma.service.findUnique({ where: { id: args.serviceId } });
  if (!service || !service.isActive) throw notFound("Servicio no encontrado o no disponible.");

  const settings = await getSettings();
  const staffFilter = args.staffId
    ? prisma.staff.findMany({ where: { id: args.staffId, isActive: true }, select: { id: true } })
    : prisma.staff.findMany({ where: { isActive: true }, select: { id: true } });
  const staffList = await staffFilter;
  const staffIds = staffList.map((s) => s.id);
  if (args.staffId && staffIds.length === 0) throw notFound("Profesional no encontrado o inactivo.");

  const ctx = await loadDayContext(prisma, {
    staffIds,
    dateStr: args.date,
    stepMinutes: settings.slotStepMinutes,
    minNoticeMs: settings.minBookingNoticeMinutes * 60_000,
    timeZone: settings.timezone,
  });

  // Merge per-staff slots by start time so the UI can show "10:00 · Ana o Lucía".
  const byTime = new Map<number, { id: string; name: string }[]>();
  for (const [staffId, windows] of ctx.windowsByStaff) {
    const blocks = ctx.blocksByStaff.get(staffId) ?? [];
    for (const start of computeStaffStartTimes({
      dateStr: args.date,
      timeZone: ctx.timeZone,
      stepMinutes: ctx.stepMinutes,
      minNoticeMs: ctx.minNoticeMs,
      now: new Date(),
      windows,
      blocks,
      service: { durationMinutes: service.durationMinutes, bufferMinutes: service.bufferMinutes },
    })) {
      const entry = byTime.get(start.getTime()) ?? [];
      const s = ctx.staffById.get(staffId);
      if (s) entry.push({ id: s.id, name: s.name });
      byTime.set(start.getTime(), entry);
    }
  }

  const slots: AvailabilitySlot[] = [...byTime.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([ts, staff]) => ({ startsAt: new Date(ts).toISOString(), staff }));

  return { date: args.date, timezone: settings.timezone, serviceId: service.id, slots };
}

/**
 * Exact-instant availability check, meant to run INSIDE the booking
 * transaction. Returns the staff ids that can take the requested start time.
 */
export async function findAvailableStaff(
  db: Db,
  args: { service: { id: string; durationMinutes: number; bufferMinutes: number; isActive: boolean }; startsAt: Date; staffId?: string },
): Promise<string[]> {
  const settings = await getSettings();
  const staffList = await db.staff.findMany({
    where: args.staffId ? { id: args.staffId, isActive: true } : { isActive: true },
    select: { id: true },
    orderBy: { createdAt: "asc" },
  });
  const staffIds = staffList.map((s) => s.id);
  if (args.staffId && staffIds.length === 0) throw notFound("Profesional no encontrado o inactivo.");

  const dateStr = dateStrInZone(args.startsAt, settings.timezone);
  const ctx = await loadDayContext(db, {
    staffIds,
    dateStr,
    stepMinutes: settings.slotStepMinutes,
    minNoticeMs: settings.minBookingNoticeMinutes * 60_000,
    timeZone: settings.timezone,
  });

  const target = args.startsAt.getTime();
  const available: string[] = [];
  for (const [staffId, windows] of ctx.windowsByStaff) {
    const blocks = ctx.blocksByStaff.get(staffId) ?? [];
    const times = computeStaffStartTimes({
      dateStr,
      timeZone: ctx.timeZone,
      stepMinutes: ctx.stepMinutes,
      minNoticeMs: ctx.minNoticeMs,
      now: new Date(),
      windows,
      blocks,
      service: { durationMinutes: args.service.durationMinutes, bufferMinutes: args.service.bufferMinutes },
    });
    if (times.some((t) => t.getTime() === target)) available.push(staffId);
  }
  return available;
}
