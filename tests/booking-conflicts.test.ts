import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { ApiError } from "@/server/http/errors";
import { createBooking, rescheduleBooking, countActiveOverlaps, cancelBooking } from "@/server/services/booking.service";
import { resetDb, seedFixtures, nextWeekdayAt } from "./helpers";
import type { AuthUser } from "@/server/auth/session";

const asUser = (u: { id: string; role: "CLIENT" | "ADMIN" }): AuthUser => ({
  id: u.id,
  email: `${u.id}@test`,
  name: "Test",
  role: u.role,
  phone: null,
});

describe("booking conflicts (anti-overlap, database-backed)", () => {
  let fx: Awaited<ReturnType<typeof seedFixtures>>;

  beforeEach(async () => {
    await resetDb();
    fx = await seedFixtures();
  });

  afterEach(async () => {
    await prisma.$disconnect();
  });

  it("creates a booking inside schedule windows", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2); // Tuesday 10:00 Madrid
    const result = await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt });
    expect(result.booking.status).toBe("CONFIRMED"); // NONE policy + autoConfirm
    expect(result.booking.staffId).toBe(fx.staff.id);
    expect(result.paymentId).toBeNull();
    expect(result.booking.endsAt.getTime() - result.booking.startsAt.getTime()).toBe(70 * 60_000); // 60 + 10 buffer
  });

  it("rejects the exact same slot for the same staff with 409", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id });
    await expect(
      createBooking(asUser(fx.client2), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id }),
    ).rejects.toMatchObject({ status: 409, code: "SLOT_UNAVAILABLE" });
  });

  it("rejects partially overlapping bookings (start 30 min later)", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id });
    const later = new Date(startsAt.getTime() + 30 * 60_000);
    await expect(
      createBooking(asUser(fx.client2), { serviceId: fx.service.id, startsAt: later, staffId: fx.staff.id }),
    ).rejects.toMatchObject({ status: 409, code: "SLOT_UNAVAILABLE" });
  });

  it("rejects a booking that lands inside the buffer tail of another", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id });
    // Existing blocks [10:00, 11:10). A 20-min service at 11:00 would overlap the buffer.
    await expect(
      createBooking(asUser(fx.client2), { serviceId: fx.service.id, startsAt: new Date(startsAt.getTime() + 60 * 60_000), staffId: fx.staff.id }),
    ).rejects.toMatchObject({ status: 409, code: "SLOT_UNAVAILABLE" });
  });

  it("allows a booking when only the other staff is requested (per-staff isolation)", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id });
    const result = await createBooking(asUser(fx.client2), { serviceId: fx.service.id, startsAt, staffId: fx.staff2.id });
    expect(result.booking.staffId).toBe(fx.staff2.id);
  });

  it("rejects a client double-booking themselves across different staff", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id });
    await expect(
      createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff2.id }),
    ).rejects.toMatchObject({ status: 409, code: "CLIENT_OVERLAP" });
  });

  it("rejects slots outside the weekly schedule", async () => {
    const sunday = nextWeekdayAt(10, 0, 0); // Sunday: no schedule
    await expect(createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt: sunday })).rejects.toBeInstanceOf(ApiError);
  });

  it("CONCURRENCY: two simultaneous requests for the same slot -> exactly one 201", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    const results = await Promise.allSettled([
      createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id }),
      createBooking(asUser(fx.client2), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id }),
    ]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect((rejected[0]!.reason as ApiError).status).toBe(409);
    // The invariant holds in the database.
    expect(await countActiveOverlaps(prisma, fx.staff.id)).toBe(0);
  });

  it("reschedule moves the booking and keeps the calendar consistent", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    const { booking } = await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt, staffId: fx.staff.id });
    const newStart = nextWeekdayAt(12, 0, 2);
    const moved = await rescheduleBooking(asUser(fx.client), booking.id, { startsAt: newStart, staffId: fx.staff.id });

    expect(moved.startsAt.toISOString()).toBe(newStart.toISOString());
    const old = await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } });
    expect(old.status).toBe("CANCELLED");
    expect(old.cancelReason).toContain("Reprogramada");
    expect(old.rescheduledTo?.reference ?? (await prisma.booking.findFirst({ where: { rescheduledFromId: old.id } }))?.reference).toBeTruthy();
    expect(await countActiveOverlaps(prisma, fx.staff.id)).toBe(0);
  });

  it("client cannot cancel inside the notice window (409), admin can", async () => {
    const startsAt = nextWeekdayAt(10, 0, 2);
    const { booking } = await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt });

    // Simulate a booking that is 2h away (inside the 12h cancellation notice)
    // by shifting its timestamps directly in the database.
    const soon = new Date(Date.now() + 2 * 3600_000);
    await prisma.booking.update({
      where: { id: booking.id },
      data: { startsAt: soon, endsAt: new Date(soon.getTime() + 70 * 60_000) },
    });
    await expect(cancelBooking(asUser(fx.client), booking.id, {})).rejects.toMatchObject({
      status: 409,
      code: "CANCELLATION_NOT_ALLOWED",
    });
    await expect(cancelBooking(asUser(fx.admin), booking.id, {})).resolves.toMatchObject({ status: "CANCELLED" });
  });
});
