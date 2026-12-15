/**
 * Notification service.
 *
 * Modes (NOTIFICATIONS_MODE):
 *  - test  (default): nothing leaves the machine. Messages are rendered,
 *          stored in the Notification log and marked as SENT by the TEST
 *          provider, so the whole flow is demoable without emailing anyone.
 *  - email: sends through the Resend HTTP API (RESEND_API_KEY). Failures are
 *          logged on the row (attempts, error) and retried by runJobs().
 *
 * Every send is deduplicated via a unique dedupeKey, so repeated webhooks,
 * double confirmations or re-runs of the reminder worker never spam clients.
 */
import type { Notification, Payment } from "@prisma/client";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { formatCents } from "@/lib/money";
import { fmtDateLong, fmtTime } from "@/lib/time";
import type { NotificationType } from "@/lib/constants";
import type { BookingWithRelations } from "./booking.service";
import { getSettings } from "./settings.service";

const MAX_ATTEMPTS = 3;

/* ------------------------------------------------------------------ */
/* Email rendering                                                     */
/* ------------------------------------------------------------------ */

function emailShell(title: string, inner: string, businessName: string): string {
  return `<!doctype html><html lang="es"><body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden">
<tr><td style="background:#0d9488;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:bold">${businessName}</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:20px;color:#0f172a">${title}</h1>
${inner}
</td></tr>
<tr><td style="padding:18px 28px;background:#f8fafc;color:#64748b;font-size:12px">
Este mensaje se ha enviado automáticamente por el sistema de reservas.<br>
Gestiona tus citas desde tu panel: ${env.appUrl}/dashboard
</td></tr>
</table></td></tr></table></body></html>`;
}

function bookingDetailsHtml(b: BookingWithRelations, tz: string): string {
  const rows: [string, string][] = [
    ["Servicio", b.service.name],
    ["Profesional", b.staff.name],
    ["Fecha", fmtDateLong(b.startsAt, tz)],
    ["Hora", `${fmtTime(b.startsAt, tz)} (${b.durationMinutes} min)`],
    ["Importe", formatCents(b.priceCents)],
  ];
  if (b.depositCents) rows.push(["Señal", formatCents(b.depositCents)]);
  rows.push(["Código de reserva", b.reference]);
  const tr = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-size:14px;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;font-size:14px;font-weight:bold">${v}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px">${tr}</table>`;
}

interface TemplateCtx {
  businessName: string;
  tz: string;
  clientName: string;
  booking: BookingWithRelations;
}

function renderTemplate(type: NotificationType, ctx: TemplateCtx): { subject: string; body: string } {
  const { businessName, tz, clientName, booking: b } = ctx;
  const manage = `${env.appUrl}/booking/${b.reference}`;
  const button = (label: string, url: string) =>
    `<a href="${url}" style="display:inline-block;background:#0d9488;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:bold;font-size:14px">${label}</a>`;
  const details = bookingDetailsHtml(b, tz);

  switch (type) {
    case "BOOKING_CREATED":
      return {
        subject: `Reserva recibida · ${b.service.name} (${b.reference})`,
        body: emailShell(
          `Hola ${clientName}, hemos recibido tu reserva`,
          `<p style="font-size:14px;line-height:1.6">Tu reserva queda <strong>pendiente de pago</strong>. Completa la señal para confirmar tu cita.</p>${details}<p>${button("Completar el pago", `${env.appUrl}/booking/${b.reference}`)}</p>`,
          businessName,
        ),
      };
    case "BOOKING_CONFIRMED":
      return {
        subject: `Reserva confirmada · ${b.service.name} con ${b.staff.name}`,
        body: emailShell(
          `Hola ${clientName}, tu reserva está confirmada`,
          `<p style="font-size:14px;line-height:1.6">Te esperamos. Si necesitas cambiar la cita puedes hacerlo desde tu panel.</p>${details}<p>${button("Ver mi reserva", manage)}</p>`,
          businessName,
        ),
      };
    case "BOOKING_CANCELLED":
      return {
        subject: `Reserva cancelada · ${b.service.name} (${b.reference})`,
        body: emailShell(
          `Hola ${clientName}, tu reserva ha sido cancelada`,
          `<p style="font-size:14px;line-height:1.6">Motivo: <strong>${b.cancelReason ?? "—"}</strong>.</p>${details}`,
          businessName,
        ),
      };
    case "BOOKING_RESCHEDULED":
      return {
        subject: `Cita reprogramada · ${b.service.name} (${b.reference})`,
        body: emailShell(
          `Hola ${clientName}, tu cita se ha reprogramado`,
          `<p style="font-size:14px;line-height:1.6">Estos son los detalles de tu nueva cita. El código anterior queda cancelado.</p>${details}<p>${button("Ver mi reserva", manage)}</p>`,
          businessName,
        ),
      };
    case "BOOKING_REMINDER":
      return {
        subject: `Recordatorio: tu cita de ${b.service.name} es pronto`,
        body: emailShell(
          `Hola ${clientName}, un recordatorio de tu cita`,
          `<p style="font-size:14px;line-height:1.6">Tu cita está próxima. Si no puedes asistir, cancela con antelación desde tu panel.</p>${details}<p>${button("Gestionar mi cita", manage)}</p>`,
          businessName,
        ),
      };
    default:
      return { subject: `Aviso · ${businessName}`, body: emailShell("Aviso", "<p>Sin contenido.</p>", businessName) };
  }
}

function renderPaymentTemplate(type: "PAYMENT_RECEIVED" | "PAYMENT_REFUNDED", ctx: TemplateCtx & { amountCents: number; kind: string }): { subject: string; body: string } {
  const { businessName, clientName, amountCents, kind } = ctx;
  const amount = formatCents(amountCents);
  if (type === "PAYMENT_RECEIVED") {
    return {
      subject: `Pago recibido: ${amount} · ${businessName}`,
      body: emailShell(
        `Hola ${clientName}, hemos recibido tu pago`,
        `<p style="font-size:14px;line-height:1.6">Hemos registrado correctamente el pago de <strong>${amount}</strong> (${kind}). Tu reserva queda actualizada.</p>`,
        businessName,
      ),
    };
  }
  return {
    subject: `Reembolso emitido: ${amount} · ${businessName}`,
    body: emailShell(
      `Hola ${clientName}, te hemos reembolsado ${amount}`,
      `<p style="font-size:14px;line-height:1.6">El importe de <strong>${amount}</strong> (${kind}) ha sido reembolsado. Puede tardar unos días en aparecer en tu cuenta.</p>`,
      businessName,
    ),
  };
}

/* ------------------------------------------------------------------ */
/* Core                                                                */
/* ------------------------------------------------------------------ */

async function createNotification(input: {
  type: NotificationType;
  bookingId?: string | null;
  toEmail: string;
  toName?: string;
  subject: string;
  body: string;
  dedupeKey?: string;
}): Promise<boolean> {
  if (input.dedupeKey) {
    const existing = await prisma.notification.findUnique({ where: { dedupeKey: input.dedupeKey }, select: { id: true } });
    if (existing) return false;
  }
  const row = await prisma.notification.create({
    data: {
      type: input.type,
      bookingId: input.bookingId ?? null,
      toEmail: input.toEmail,
      toName: input.toName ?? null,
      subject: input.subject,
      body: input.body,
      dedupeKey: input.dedupeKey,
      provider: env.notificationsMode === "email" ? "RESEND" : "TEST",
    },
  });
  await attemptSend(row);
  return true;
}

export async function attemptSend(row: Notification): Promise<Notification> {
  if (row.status === "SENT") return row;
  const attempts = row.attempts + 1;

  if (env.notificationsMode !== "email") {
    // TEST provider: simulate a successful delivery instantly.
    return prisma.notification.update({
      where: { id: row.id },
      data: { status: "SENT", sentAt: new Date(), attempts, provider: "TEST", error: null },
    });
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.resendApiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.notificationsFrom,
        to: [row.toEmail],
        subject: row.subject,
        html: row.body,
      }),
    });
    if (!res.ok) throw new Error(`Resend API ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return prisma.notification.update({ where: { id: row.id }, data: { status: "SENT", sentAt: new Date(), attempts } });
  } catch (e) {
    const error = e instanceof Error ? e.message : "unknown error";
    return prisma.notification.update({
      where: { id: row.id },
      data: { status: "FAILED", attempts, error: error.slice(0, 500) },
    });
  }
}

const DEDUPE_KEYS: Partial<Record<NotificationType, (b: BookingWithRelations) => string>> = {
  BOOKING_CREATED: (b) => `created:${b.id}`,
  BOOKING_CONFIRMED: (b) => `confirmed:${b.id}`,
  BOOKING_CANCELLED: (b) => `cancelled:${b.id}`,
  BOOKING_RESCHEDULED: (b) => `rescheduled:${b.id}`,
  BOOKING_REMINDER: (b) => `reminder:${b.id}:${b.startsAt.toISOString()}`,
};

export async function notifyBookingEvent(type: NotificationType, booking: BookingWithRelations): Promise<boolean> {
  const settings = await getSettings();
  const { subject, body } = renderTemplate(type, {
    businessName: settings.name,
    tz: settings.timezone,
    clientName: booking.client.name,
    booking,
  });
  return createNotification({
    type,
    bookingId: booking.id,
    toEmail: booking.client.email,
    toName: booking.client.name,
    subject,
    body,
    dedupeKey: DEDUPE_KEYS[type]?.(booking),
  });
}

export type PaymentWithBooking = Payment & { booking: BookingWithRelations };

export async function notifyPaymentEvent(
  type: "PAYMENT_RECEIVED" | "PAYMENT_REFUNDED",
  payment: PaymentWithBooking,
): Promise<boolean> {
  const settings = await getSettings();
  const { subject, body } = renderPaymentTemplate(type, {
    businessName: settings.name,
    tz: settings.timezone,
    clientName: payment.booking.client.name,
    booking: payment.booking,
    amountCents: payment.amountCents,
    kind: payment.type === "FULL" ? "pago completo" : "señal",
  });
  return createNotification({
    type,
    bookingId: payment.booking.id,
    toEmail: payment.booking.client.email,
    toName: payment.booking.client.name,
    subject,
    body,
    dedupeKey: `${type === "PAYMENT_RECEIVED" ? "payment" : "refund"}:${payment.id}`,
  });
}

/* ------------------------------------------------------------------ */
/* Worker: reminders + retries                                         */
/* ------------------------------------------------------------------ */

export interface JobsSummary {
  remindersQueued: number;
  retried: number;
  sent: number;
  failed: number;
}

/**
 * Runs the background jobs. Triggered by POST/GET /api/jobs/run
 * (Vercel Cron, manual admin button or any external scheduler).
 */
export async function runJobs(): Promise<JobsSummary> {
  const settings = await getSettings();
  const now = new Date();
  const windowEnd = new Date(now.getTime() + settings.reminderHoursBefore * 3600_000);

  // 1. Reminder window: upcoming active bookings inside the window.
  const upcoming = await prisma.booking.findMany({
    where: {
      status: { in: ["PENDING", "CONFIRMED"] },
      startsAt: { gte: now, lte: windowEnd },
    },
    include: { client: true, staff: true, service: true, payments: true },
    orderBy: { startsAt: "asc" },
    take: 200,
  });

  let remindersQueued = 0;
  for (const b of upcoming) {
    const created = await notifyBookingEvent("BOOKING_REMINDER", b);
    if (created) remindersQueued += 1;
  }

  // 2. Retry failed / queued notifications (email mode).
  let retried = 0;
  let sent = 0;
  let failed = 0;
  if (env.notificationsMode === "email") {
    const pending = await prisma.notification.findMany({
      where: { status: { in: ["QUEUED", "FAILED"] }, attempts: { lt: MAX_ATTEMPTS } },
      orderBy: { createdAt: "asc" },
      take: 100,
    });
    for (const n of pending) {
      retried += 1;
      const result = await attemptSend(n);
      if (result.status === "SENT") sent += 1;
      else failed += 1;
    }
  }

  return { remindersQueued, retried, sent, failed };
}
