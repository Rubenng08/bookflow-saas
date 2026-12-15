/**
 * Timezone-aware date helpers.
 *
 * All instants are stored as UTC. The business operates in a wall-clock
 * timezone (default Europe/Madrid) configured in BusinessSettings.
 * Pure module: safe to import from both server and client components.
 */

export const FALLBACK_TIMEZONE = "Europe/Madrid";

function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = Number(p.value);
  return { year: map.year, month: map.month, day: map.day, hour: map.hour, minute: map.minute };
}

/** Offset (ms) of the wall clock in `timeZone` at the given instant. */
function tzOffsetMs(date: Date, timeZone: string): number {
  const p = zonedParts(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0);
  return asUtc - date.getTime();
}

/**
 * Converts a wall-clock date ("YYYY-MM-DD") + minutes of day in `timeZone`
 * into a UTC instant. Two-pass algorithm to stay correct across DST changes.
 */
export function zonedTimeToUtc(dateStr: string, minutesOfDay: number, timeZone: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, Math.floor(minutesOfDay / 60), minutesOfDay % 60);
  const off1 = tzOffsetMs(new Date(guess), timeZone);
  const ts = guess - off1;
  const off2 = tzOffsetMs(new Date(ts), timeZone);
  return new Date(off2 === off1 ? ts : guess - off2);
}

/** "YYYY-MM-DD" of the given instant expressed in `timeZone`. */
export function dateStrInZone(date: Date, timeZone: string): string {
  const p = zonedParts(date, timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function minutesOfDayInZone(date: Date, timeZone: string): number {
  const p = zonedParts(date, timeZone);
  return p.hour * 60 + p.minute;
}

/** Day of week (0 = Sunday … 6 = Saturday) for a calendar date string. */
export function weekdayOfDateStr(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function dateStrPlusDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function minutesOfDay(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export function formatMinutesOfDay(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** UTC interval covering the whole wall-clock day of `dateStr`. */
export function dayRangeUtc(dateStr: string, timeZone: string): { start: Date; end: Date } {
  const start = zonedTimeToUtc(dateStr, 0, timeZone);
  const end = zonedTimeToUtc(dateStrPlusDays(dateStr, 1), 0, timeZone);
  return { start, end };
}

/** Half-open interval overlap test: [aStart, aEnd) vs [bStart, bEnd). */
export function intervalsOverlap(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}

/* ---------- Display helpers (es-ES) ---------- */

export function fmtTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("es-ES", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

export function fmtDateLong(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("es-ES", { timeZone, weekday: "long", day: "numeric", month: "long" }).format(date);
}

export function fmtDateShort(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("es-ES", { timeZone, day: "numeric", month: "short" }).format(date);
}

export function fmtDateTime(date: Date, timeZone: string): string {
  return `${fmtDateShort(date, timeZone)} · ${fmtTime(date, timeZone)}`;
}

export const WEEKDAY_LABELS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
/** Weekday order starting on Monday (for admin schedule editors). */
export const WEEKDAYS_MON_FIRST = [1, 2, 3, 4, 5, 6, 0];
