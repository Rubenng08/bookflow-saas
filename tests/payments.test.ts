import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { createBooking } from "@/server/services/booking.service";
import {
  initiateCheckout,
  markPaid,
  mockComplete,
  processProviderEvent,
  refundByAdmin,
  signTestEvent,
  verifyWebhookSignature,
} from "@/server/services/payment.service";
import { resetDb, seedFixtures, nextWeekdayAt } from "./helpers";
import type { AuthUser } from "@/server/auth/session";
import type { BookingWithRelations } from "@/server/services/booking.service";

const asUser = (u: { id: string; role: string }): AuthUser => ({
  id: u.id,
  email: "t@t",
  name: "T",
  role: u.role as "CLIENT" | "ADMIN",
  phone: null,
});

async function loadBooking(id: string): Promise<BookingWithRelations> {
  return prisma.booking.findUniqueOrThrow({
    where: { id },
    include: { client: true, staff: true, service: true, payments: true },
  });
}

describe("payments (test provider, webhook pipeline)", () => {
  let fx: Awaited<ReturnType<typeof seedFixtures>>;

  beforeEach(async () => {
    await resetDb();
    fx = await seedFixtures({ policy: "DEPOSIT" });
  });

  afterEach(async () => {
    await prisma.$disconnect();
  });

  async function depositBooking() {
    const result = await createBooking(asUser(fx.client), { serviceId: fx.service.id, startsAt: nextWeekdayAt(10, 0, 4) });
    return { booking: await loadBooking(result.booking.id), paymentId: result.paymentId! };
  }

  it("creates a PENDING payment for DEPOSIT policy and keeps the booking PENDING", async () => {
    const { booking, paymentId } = await depositBooking();
    expect(paymentId).toBeTruthy();
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    expect(payment.amountCents).toBe(1500);
    expect(payment.status).toBe("PENDING");
    expect(payment.type).toBe("DEPOSIT");
    expect(booking.status).toBe("PENDING");
    expect(booking.paymentStatus).toBe("PENDING");
  });

  it("initiateCheckout returns the mock checkout URL (test mode)", async () => {
    const { booking, paymentId } = await depositBooking();
    const result = await initiateCheckout(asUser(fx.client), booking.id);
    expect(result.paymentId).toBe(paymentId);
    expect(result.checkoutUrl).toMatch(/^\/pay\//);
  });

  it("markPaid is idempotent and auto-confirms the booking", async () => {
    const { booking, paymentId } = await depositBooking();
    const first = await markPaid(paymentId);
    expect(first).toEqual({ paid: true, confirmed: true });

    const again = await markPaid(paymentId);
    expect(again).toEqual({ paid: false, confirmed: false });

    const after = await loadBooking(booking.id);
    expect(after.status).toBe("CONFIRMED");
    expect(after.paymentStatus).toBe("PAID");
    // Only one PAYMENT_RECEIVED notification despite the double call.
    const notifs = await prisma.notification.findMany({ where: { type: "PAYMENT_RECEIVED", bookingId: booking.id } });
    expect(notifs).toHaveLength(1);
  });

  it("processProviderEvent dedupes repeated webhook events", async () => {
    const { paymentId } = await depositBooking();
    const event = { id: `evt_${randomUUID()}`, type: "checkout.session.completed", data: { object: { metadata: { paymentId } } } };
    const first = await processProviderEvent("TEST", event);
    expect(first.duplicate).toBe(false);
    const second = await processProviderEvent("TEST", event);
    expect(second.duplicate).toBe(true);
    // Payment ends in exactly one PAID state.
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    expect(payment.status).toBe("PAID");
  });

  it("mockComplete walks the same webhook pipeline", async () => {
    const { paymentId } = await depositBooking();
    const { duplicate } = await mockComplete(paymentId, "success");
    expect(duplicate).toBe(false);
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    expect(payment.status).toBe("PAID");
    const events = await prisma.webhookEvent.findMany({ where: { provider: "TEST" } });
    expect(events).toHaveLength(1);
  });

  it("failed mock payment marks the payment FAILED but keeps the booking awaiting", async () => {
    const { booking, paymentId } = await depositBooking();
    await mockComplete(paymentId, "fail");
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    expect(payment.status).toBe("FAILED");
    const after = await loadBooking(booking.id);
    expect(after.status).toBe("PENDING");
    // retry flow: initiateCheckout resets the payment to PENDING
    await initiateCheckout(asUser(fx.client), booking.id);
    const reset = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    expect(reset.status).toBe("PENDING");
  });

  it("admin refund marks REFUNDED and notifies once", async () => {
    const { booking, paymentId } = await depositBooking();
    await markPaid(paymentId);
    const result = await refundByAdmin(paymentId);
    expect(result.refunded).toBe(true);
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    expect(payment.status).toBe("REFUNDED");
    const after = await loadBooking(booking.id);
    expect(after.paymentStatus).toBe("REFUNDED");
    const refunds = await prisma.notification.findMany({ where: { type: "PAYMENT_REFUNDED", bookingId: booking.id } });
    expect(refunds).toHaveLength(1);
  });

  it("webhook signature verification (TEST provider)", async () => {
    const body = JSON.stringify({ id: "evt_x", type: "noop" });
    const good = signTestEvent(body);
    const headers = new Headers({ "x-bookflow-signature": good });
    expect(verifyWebhookSignature("TEST", body, headers)).toBe(true);
    expect(verifyWebhookSignature("TEST", body, new Headers({ "x-bookflow-signature": "deadbeef" }))).toBe(false);
    expect(verifyWebhookSignature("TEST", body + " ", new Headers({ "x-bookflow-signature": good }))).toBe(false);
    expect(verifyWebhookSignature("STRIPE", body, headers)).toBe(false);
  });
});

describe("webhook signature (Stripe scheme)", () => {
  it("accepts a well-formed stripe-signature and rejects stale timestamps", async () => {
    const { createHmac } = await import("node:crypto");
    const { env } = await import("@/lib/env");
    const body = JSON.stringify({ id: "evt_s", type: "checkout.session.completed" });
    const t = Math.floor(Date.now() / 1000);
    const v1 = createHmac("sha256", env.paymentsWebhookSecret).update(`${t}.${body}`).digest("hex");
    const ok = new Headers({ "stripe-signature": `t=${t},v1=${v1}` });
    expect(verifyWebhookSignature("STRIPE", body, ok)).toBe(true);

    const stale = t - 3600;
    const v1Old = createHmac("sha256", env.paymentsWebhookSecret).update(`${stale}.${body}`).digest("hex");
    const bad = new Headers({ "stripe-signature": `t=${stale},v1=${v1Old}` });
    expect(verifyWebhookSignature("STRIPE", body, bad)).toBe(false);
  });
});
