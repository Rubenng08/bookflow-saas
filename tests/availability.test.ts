import { describe, expect, it } from "vitest";
import { computeStaffStartTimes } from "@/server/services/availability.service";
import { zonedTimeToUtc, intervalsOverlap } from "@/lib/time";

const service = { durationMinutes: 60, bufferMinutes: 10 };
const base = {
  dateStr: "2026-12-17", // Thursday
  timeZone: "Europe/Madrid",
  stepMinutes: 15,
  minNoticeMs: 0,
  now: new Date("2026-12-10T00:00:00Z"),
};

describe("availability engine (pure)", () => {
  it("generates slots stepping from the window start and fitting duration+buffer", () => {
    const slots = computeStaffStartTimes({
      ...base,
      windows: [{ dayOfWeek: 4, startTime: "09:00", endTime: "11:00" }],
      blocks: [],
      service,
    });
    // Window 09:00-11:00 (120 min). Blocked per slot = 70 min.
    // Starts: 09:00, 09:15, 09:30, 09:45 (09:45+70=10:55 <= 11:00), NOT 10:00 (10:00+70=11:10).
    expect(slots.map((s) => s.toISOString())).toEqual([
      zonedTimeToUtc("2026-12-17", 9 * 60, "Europe/Madrid").toISOString(),
      zonedTimeToUtc("2026-12-17", 9 * 60 + 15, "Europe/Madrid").toISOString(),
      zonedTimeToUtc("2026-12-17", 9 * 60 + 30, "Europe/Madrid").toISOString(),
      zonedTimeToUtc("2026-12-17", 9 * 60 + 45, "Europe/Madrid").toISOString(),
    ]);
  });

  it("combines multiple windows per day (morning + afternoon tramos)", () => {
    const slots = computeStaffStartTimes({
      ...base,
      windows: [
        { dayOfWeek: 4, startTime: "09:00", endTime: "10:00" }, // 30-min service: 09:00, 09:15, 09:30
        { dayOfWeek: 4, startTime: "16:00", endTime: "18:00" }, // 16:00 .. 17:30
      ],
      blocks: [],
      service: { durationMinutes: 30, bufferMinutes: 0 },
    });
    const minutes = slots.map((s) => new Date(s).getUTCHours() * 60 + new Date(s).getUTCMinutes());
    // Winter (CET): local 09:00 = 08:00Z; local 16:00 = 15:00Z
    expect(minutes).toEqual([480, 495, 510, 900, 915, 930, 945, 960, 975, 990]);
  });

  it("ignores windows of other weekdays", () => {
    const slots = computeStaffStartTimes({
      ...base,
      windows: [{ dayOfWeek: 5, startTime: "09:00", endTime: "14:00" }],
      blocks: [],
      service,
    });
    expect(slots).toHaveLength(0);
  });

  it("excludes slots overlapping an active booking including its buffer", () => {
    // Existing booking 10:00 -> 11:10 (60 + 10 buffer), local Madrid time.
    const busyFrom = zonedTimeToUtc("2026-12-17", 10 * 60, "Europe/Madrid");
    const busyTo = new Date(busyFrom.getTime() + 70 * 60_000);
    const slots = computeStaffStartTimes({
      ...base,
      windows: [{ dayOfWeek: 4, startTime: "09:00", endTime: "13:00" }],
      blocks: [{ startsAt: busyFrom, endsAt: busyTo }],
      service,
    });
    // Every slot blocks 70 minutes. 09:00 would end at 10:10 (inside the busy
    // interval), so the whole morning before the block is unusable for this
    // service; the first free grid point is 11:15 (11:00 would end at 12:10
    // but still touches the buffer until 11:10).
    const iso = slots.map((s) => s.toISOString());
    expect(iso).toEqual([
      zonedTimeToUtc("2026-12-17", 11 * 60 + 15, "Europe/Madrid").toISOString(),
      zonedTimeToUtc("2026-12-17", 11 * 60 + 30, "Europe/Madrid").toISOString(),
      zonedTimeToUtc("2026-12-17", 11 * 60 + 45, "Europe/Madrid").toISOString(), // ends 12:55 <= 13:00
    ]);
  });

  it("excludes slots overlapping time-off blocks", () => {
    const from = zonedTimeToUtc("2026-12-17", 8 * 60, "Europe/Madrid");
    const to = zonedTimeToUtc("2026-12-17", 10 * 60, "Europe/Madrid");
    const slots = computeStaffStartTimes({
      ...base,
      windows: [{ dayOfWeek: 4, startTime: "09:00", endTime: "13:00" }],
      blocks: [{ startsAt: from, endsAt: to }],
      service,
    });
    // 09:00 blocked (overlaps the closure), 10:00 onward is free.
    const first = slots[0]!;
    expect(first.toISOString()).toBe(zonedTimeToUtc("2026-12-17", 10 * 60, "Europe/Madrid").toISOString());
  });

  it("applies the minimum notice window", () => {
    const now = new Date("2026-12-17T08:00:00Z"); // 09:00 in Madrid (winter)
    const slots = computeStaffStartTimes({
      ...base,
      now,
      minNoticeMs: 60 * 60_000, // 1h
      windows: [{ dayOfWeek: 4, startTime: "09:00", endTime: "13:00" }],
      blocks: [],
      service: { durationMinutes: 30, bufferMinutes: 0 },
    });
    // Earliest allowed = 10:00 Madrid (09:00 + 1h notice)
    const first = slots[0]!;
    expect(first.toISOString()).toBe(zonedTimeToUtc("2026-12-17", 10 * 60, "Europe/Madrid").toISOString());
  });
});

describe("timezone helpers", () => {
  it("maps wall-clock times to UTC across DST (Madrid)", () => {
    // Winter (CET, UTC+1)
    expect(zonedTimeToUtc("2026-12-17", 9 * 60 + 30, "Europe/Madrid").toISOString()).toBe("2026-12-17T08:30:00.000Z");
    // Summer (CEST, UTC+2)
    expect(zonedTimeToUtc("2026-06-17", 9 * 60 + 30, "Europe/Madrid").toISOString()).toBe("2026-06-17T07:30:00.000Z");
  });

  it("treats intervals as half-open (touching is not overlapping)", () => {
    const a = new Date("2026-12-17T09:00:00Z");
    const aEnd = new Date("2026-12-17T10:00:00Z");
    const b = new Date("2026-12-17T10:00:00Z");
    const bEnd = new Date("2026-12-17T11:00:00Z");
    expect(intervalsOverlap(a, aEnd, b, bEnd)).toBe(false);
    expect(intervalsOverlap(b, bEnd, a, aEnd)).toBe(false);
    expect(intervalsOverlap(a, aEnd, new Date("2026-12-17T09:59:00Z"), bEnd)).toBe(true);
  });
});
