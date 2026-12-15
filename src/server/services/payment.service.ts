/**
 * Payment service: deposits (señales) and full prepayments.
 *
 * PAYMENTS_MODE:
 *  - disabled: no payment flow at all (bookings behave as paymentPolicy=NONE).
 *  - test:     an internal mock checkout page (/pay/[paymentId]) completes
 *              payments through the SAME webhook pipeline as production:
 *              the page calls /api/payments/mock/complete which builds a
 *              signed event and feeds it to processProviderEvent().
 *  - stripe:   real Stripe Checkout Sessions (REST API, no SDK) and webhook
 *              signature verification (stripe-signature header, HMAC-SHA256).
 *
 * Idempotency: every processed event id lands in the WebhookEvent table
 * (unique per provider), and markPaid() itself is a no-op for payments that
 * are already PAID.
 */
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { Payment } from "@prisma/client";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { ApiError, conflict, forbidden, notFound } from "@/server/http/errors";
import type { AuthUser } from "@/server/auth/session";
import { assertOwnership } from "@/server/auth/session";
import { loadBooking, type BookingWithRelations } from "./booking.service";
import { notifyBookingEvent, notifyPaymentEvent } from "./notification.service";
import { getSettings } from "./settings.service";

export type PaymentWithBooking = Payment & { booking: BookingWithRelations };

/* ------------------------------------------------------------------ */
/* Checkout initiation                                                 */
/* ------------------------------------------------------------------ */

async function loadPaymentWithBooking(paymentId: string): Promise<PaymentWithBooking> {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { booking: { include: { client: true, staff: true, service: true, payments: true } } },
  });
  if (!payment) throw notFound("Pago no encontrado.");
  return payment as PaymentWithBooking;
}

/** POST /api/bookings/:id/pay — returns the checkout URL for the pending payment. */
export async function initiateCheckout(actor: AuthUser, bookingId: string): Promise<{ paymentId: string; checkoutUrl: string }> {
  const booking = await loadBooking(bookingId);
  assertOwnership(booking.clientId, actor);
  if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
    throw conflict("INVALID_STATUS", "Esta reserva ya no acepta pagos.");
  }
  if (env.paymentsMode === "disabled") {
    throw conflict("PAYMENTS_DISABLED", "Los pagos online están desactivados en este entorno.");
  }

  let payment = booking.payments.find((p) => p.status !== "REFUNDED") ?? null;
  if (!payment) {
    const policy = booking.paymentPolicy;
    if (policy === "NONE") throw conflict("NO_PAYMENT_REQUIRED", "Esta reserva se paga en el centro.");
    payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,
        type: policy,
        amountCents: policy === "FULL" ? booking.priceCents : booking.depositCents!,
        provider: env.paymentsMode === "stripe" ? "STRIPE" : "TEST",
        idempotencyKey: `init:${booking.id}`,
      },
    });
  }
  if (payment.status === "PAID") throw conflict("ALREADY_PAID", "Esta reserva ya está pagada.");

  const fresh = await loadPaymentWithBooking(payment.id);

  if (env.paymentsMode === "test") {
    // Mock checkout: an unguessable internal page that signs a webhook event.
    const providerRef = fresh.status === "PENDING" && fresh.providerRef ? fresh.providerRef : `test_${randomUUID()}`;
    const updated = await prisma.payment.update({
      where: { id: fresh.id },
      data: { status: "PENDING", providerRef },
    });
    return { paymentId: updated.id, checkoutUrl: `/pay/${updated.id}` };
  }

  // Stripe mode: create a real Checkout Session.
  const settings = await getSettings();
  const session = await stripeRequest("/checkout/sessions", {
    mode: "payment",
    success_url: `${env.appUrl}/booking/${booking.reference}?paid=1`,
    cancel_url: `${env.appUrl}/booking/${booking.reference}?cancelled=1`,
    customer_email: booking.client.email,
    client_reference_id: booking.reference,
    "metadata[bookingId]": booking.id,
    "metadata[paymentId]": fresh.id,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": settings.currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(fresh.amountCents),
    "line_items[0][price_data][product_data][name]": `${booking.service.name} — ${settings.name}`,
    "line_items[0][price_data][product_data][description]":
      fresh.type === "DEPOSIT" ? "Señal de reserva" : "Pago completo de la reserva",
  });
  await prisma.payment.update({ where: { id: fresh.id }, data: { providerRef: session.id as string, status: "PENDING" } });
  if (typeof session.url !== "string") throw new ApiError(502, "STRIPE_ERROR", "Stripe no devolvió una URL de pago.");
  return { paymentId: fresh.id, checkoutUrl: session.url };
}

/* ------------------------------------------------------------------ */
/* Webhook signature verification                                      */
/* ------------------------------------------------------------------ */

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function hmac(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/**
 * Verifies webhook authenticity.
 *  - TEST provider: x-bookflow-signature = hex(HMAC-SHA256(body, secret))
 *  - STRIPE provider: standard stripe-signature header (t=…,v1=…)
 */
export function verifyWebhookSignature(provider: string, rawBody: string, headers: Headers): boolean {
  if (provider === "STRIPE") {
    const header = headers.get("stripe-signature");
    if (!header) return false;
    let timestamp = "";
    const signatures: string[] = [];
    for (const part of header.split(",")) {
      const [k, v] = part.split("=");
      if (k?.trim() === "t") timestamp = v ?? "";
      if (k?.trim() === "v1") signatures.push(v ?? "");
    }
    if (!timestamp || signatures.length === 0) return false;
    const age = Math.abs(Date.now() / 1000 - Number(timestamp));
    if (!Number.isFinite(age) || age > 300) return false; // replay protection
    const expected = hmac(env.paymentsWebhookSecret, `${timestamp}.${rawBody}`);
    return signatures.some((sig) => safeEqual(sig, expected));
  }
  // TEST provider
  const signature = headers.get("x-bookflow-signature");
  if (!signature) return false;
  return safeEqual(signature, hmac(env.paymentsWebhookSecret, rawBody));
}

/** Signs a TEST-provider event (used by the mock checkout flow). */
export function signTestEvent(rawBody: string): string {
  return hmac(env.paymentsWebhookSecret, rawBody);
}

/* ------------------------------------------------------------------ */
/* Event processing (idempotent)                                       */
/* ------------------------------------------------------------------ */

export interface ProviderEvent {
  id: string;
  type: string;
  data?: { object?: { metadata?: { paymentId?: string }; payment_intent?: string } };
}

export async function processProviderEvent(provider: "TEST" | "STRIPE", event: ProviderEvent): Promise<{ duplicate: boolean; result?: unknown }> {
  // Dedupe: a unique (provider, eventId) row means the event is new.
  try {
    await prisma.webhookEvent.create({
      data: { provider, eventId: event.id, type: event.type, payload: JSON.stringify(event).slice(0, 5000) },
    });
  } catch (e) {
    if (e instanceof Error && "code" in e && (e as { code?: string }).code === "P2002") return { duplicate: true };
    throw e;
  }

  const paymentId = event.data?.object?.metadata?.paymentId;
  switch (event.type) {
    case "checkout.session.completed": {
      if (!paymentId) return { duplicate: false, result: { ignored: true } };
      const result = await markPaid(paymentId, { intent: event.data?.object?.payment_intent });
      return { duplicate: false, result };
    }
    case "charge.refunded": {
      if (!paymentId) return { duplicate: false, result: { ignored: true } };
      return { duplicate: false, result: await markRefunded(paymentId) };
    }
    case "mock.payment_failed": {
      if (!paymentId) return { duplicate: false, result: { ignored: true } };
      return { duplicate: false, result: await markFailed(paymentId) };
    }
    default:
      return { duplicate: false, result: { ignored: true } };
  }
}

/* ------------------------------------------------------------------ */
/* State transitions                                                   */
/* ------------------------------------------------------------------ */

export async function markPaid(paymentId: string, opts: { intent?: string } = {}): Promise<{ paid: boolean; confirmed: boolean } | null> {
  const settings = await getSettings();
  const outcome = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { booking: true } });
    if (!payment) return null;
    if (payment.status === "PAID") return { paid: false, confirmed: false };

    const updated = await tx.payment.update({
      where: { id: payment.id },
      data: { status: "PAID", paidAt: new Date(), providerIntent: opts.intent ?? payment.providerIntent },
      include: { booking: true },
    });
    await tx.booking.update({ where: { id: payment.bookingId }, data: { paymentStatus: "PAID" } });

    let confirmed = false;
    if (updated.booking.status === "PENDING" && settings.autoConfirmBookings) {
      await tx.booking.update({ where: { id: payment.bookingId }, data: { status: "CONFIRMED" } });
      confirmed = true;
    }
    return { paid: true, confirmed };
  });
  if (!outcome) return null;

  // Notifications outside the transaction (best effort).
  const payment = await loadPaymentWithBooking(paymentId);
  try {
    await notifyPaymentEvent("PAYMENT_RECEIVED", payment);
    if (outcome.confirmed) await notifyBookingEvent("BOOKING_CONFIRMED", payment.booking);
  } catch (e) {
    console.error("[payment] notification failed:", e);
  }
  return outcome;
}

export async function markRefunded(paymentId: string): Promise<{ refunded: boolean } | null> {
  const outcome = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { booking: true } });
    if (!payment) return null;
    if (payment.status === "REFUNDED") return { refunded: false };
    await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED", refundedAt: new Date() } });
    await tx.booking.update({ where: { id: payment.bookingId }, data: { paymentStatus: "REFUNDED" } });
    return { refunded: true };
  });
  if (!outcome) return null;

  if (outcome.refunded) {
    const payment = await loadPaymentWithBooking(paymentId);
    try {
      await notifyPaymentEvent("PAYMENT_REFUNDED", payment);
    } catch (e) {
      console.error("[payment] notification failed:", e);
    }
  }
  return outcome;
}

export async function markFailed(paymentId: string): Promise<{ failed: boolean } | null> {
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return null;
  if (payment.status === "PAID") return { failed: false };
  await prisma.payment.update({ where: { id: paymentId }, data: { status: "FAILED" } });
  return { failed: true };
}

/** Admin action: refund a paid payment (real Stripe refund when configured). */
export async function refundByAdmin(paymentId: string): Promise<{ refunded: boolean }> {
  const payment = await loadPaymentWithBooking(paymentId);
  if (payment.status !== "PAID") throw conflict("INVALID_STATUS", "Solo se pueden reembolsar pagos completados.");

  if (payment.provider === "STRIPE" && payment.providerIntent && env.stripeSecretKey) {
    await stripeRequest("/refunds", { payment_intent: payment.providerIntent });
  }
  const result = await markRefunded(paymentId);
  return { refunded: result?.refunded ?? false };
}

/** TEST mode only: completes or fails a payment through the webhook pipeline. */
export async function mockComplete(paymentId: string, outcome: "success" | "fail"): Promise<{ duplicate: boolean; result?: unknown }> {
  if (env.paymentsMode !== "test") throw forbidden("El checkout simulado solo está disponible en modo test.");
  const payment = await prisma.payment.findUnique({ where: { id: paymentId }, select: { id: true, status: true } });
  if (!payment) throw notFound("Pago no encontrado.");
  if (payment.status === "PAID") throw conflict("ALREADY_PAID", "Este pago ya estaba completado.");

  const event: ProviderEvent = {
    id: `evt_test_${randomUUID()}`,
    type: outcome === "success" ? "checkout.session.completed" : "mock.payment_failed",
    data: { object: { metadata: { paymentId } } },
  };
  return processProviderEvent("TEST", event);
}

/* ------------------------------------------------------------------ */
/* Stripe REST helper (no SDK)                                         */
/* ------------------------------------------------------------------ */

async function stripeRequest(path: string, params: Record<string, string>): Promise<Record<string, unknown>> {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.stripeSecretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params),
  });
  const json = (await res.json()) as Record<string, unknown> & { error?: { message?: string } };
  if (!res.ok) {
    throw new ApiError(502, "STRIPE_ERROR", json.error?.message ?? "Error comunicándose con Stripe.");
  }
  return json;
}
