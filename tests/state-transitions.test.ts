import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { ApiError } from "@/server/http/errors";
import { cancelBooking, createBooking, updateBookingByAdmin } from "@/server/services/booking.service";
import { BOOKING_TRANSITIONS } from "@/lib/constants";
import { resetDb, seedFixtures, nextWeekdayAt } from "./helpers";
import type { AuthUser } from "@/server/auth/session";

const asUser = (u: { id: string; role: string }): AuthUser => ({
  id: u.id,
  email: "t@t",
  name: "T",
  role: u.role as "CLIENT" | "ADMIN",
  phone: null,
});

describe("status transitions & admin rules", () => {
  let fx: Awaited<ReturnType<typeof seedFixtures>>;

  beforeEach(async () => {
    await resetDb();
    fx = await seedFixtures();
  });

  afterEach(async () => {
    await prisma.$disconnect();
  });

  async function makeBooking(policy?: "NONE" | "DEPOSIT") {
    const service =
      policy === "DEPOSIT"
        ? await prisma.service.create({
            data: { name: "Con señal", durationMinutes: 45, bufferMinutes: 0, priceCents: 4000, paymentPolicy: "DEPOSIT", depositCents: 1000 },
          })
        : fx.service;
    return createBooking(asUser(fx.client), { serviceId: service.id, startsAt: nextWeekdayAt(11, 0, 3) });
  }

  it("transition map: terminal states accept nothing", () => {
    expect(BOOKING_TRANSITIONS.CANCELLED).toHaveLength(0);
    expect(BOOKING_TRANSITIONS.COMPLETED).toHaveLength(0);
    expect(BOOKING_TRANSITIONS.NO_SHOW).toHaveLength(0);
    expect(BOOKING_TRANSITIONS.PENDING).toContain("CONFIRMED");
    expect(BOOKING_TRANSITIONS.CONFIRMED).not.toContain("CONFIRMED");
  });

  it("admin can confirm -> complete", async () => {
    const { booking } = await makeBooking("DEPOSIT"); // PENDING (awaiting deposit)
    expect(booking.status).toBe("PENDING");
    const confirmed = await updateBookingByAdmin(booking.id, { status: "CONFIRMED" });
    expect(confirmed.status).toBe("CONFIRMED");
    const completed = await updateBookingByAdmin(booking.id, { status: "COMPLETED" });
    expect(completed.status).toBe("COMPLETED");
  });

  it("rejects illegal transitions with 409 and the allowed list", async () => {
    const { booking } = await makeBooking();
    await updateBookingByAdmin(booking.id, { status: "COMPLETED" });
    await expect(updateBookingByAdmin(booking.id, { status: "CONFIRMED" })).rejects.toMatchObject({
      status: 409,
      code: "INVALID_TRANSITION",
    });
  });

  it("cannot cancel a cancelled booking twice", async () => {
    const { booking } = await makeBooking();
    await cancelBooking(asUser(fx.client), booking.id, {});
    await expect(cancelBooking(asUser(fx.client), booking.id, {})).rejects.toMatchObject({
      status: 409,
      code: "INVALID_STATUS",
    });
  });

  it("admin cancel marks pending payments as FAILED", async () => {
    const { booking, paymentId } = await makeBooking("DEPOSIT");
    expect(paymentId).not.toBeNull();
    await updateBookingByAdmin(booking.id, { status: "CANCELLED" });
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId! } });
    expect(payment.status).toBe("FAILED");
  });

  it("admin can save internal notes without touching the status", async () => {
    const { booking } = await makeBooking();
    const updated = await updateBookingByAdmin(booking.id, { internalNotes: "Cliente con sensibilidad" });
    expect(updated.internalNotes).toBe("Cliente con sensibilidad");
    expect(updated.status).toBe(booking.status);
  });

  it("client role cannot use admin operations (guards)", async () => {
    const { booking } = await makeBooking();
    // assertRole / assertOwnership are pure guards used by the routes.
    const { assertRole, assertOwnership } = await import("@/server/auth/session");
    expect(() => assertRole("CLIENT", "ADMIN")).toThrowError(ApiError);
    const foreign = { ...asUser(fx.client2) };
    expect(() => assertOwnership(booking.clientId, foreign)).toThrowError(ApiError);
    expect(() => assertOwnership(booking.clientId, asUser(fx.client))).not.toThrow();
    expect(() => assertOwnership(booking.clientId, asUser(fx.admin))).not.toThrow();
  });
});
