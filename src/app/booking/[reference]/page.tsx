import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { formatCents } from "@/lib/money";
import { fmtDateLong, fmtTime } from "@/lib/time";
import { PAYMENT_POLICY_LABELS, type PaymentPolicy } from "@/lib/constants";
import { getAuthUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings.service";
import { SiteHeader } from "@/components/site/site-header";
import { IconBanknote, IconCalendar, IconCheck, IconClock, IconUser } from "@/components/icons";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/feedback";
import { PaymentBadge, StatusBadge } from "@/components/ui/tabs";
import { PayDepositButton } from "@/components/booking/pay-deposit-button";

export const dynamic = "force-dynamic";

export default async function BookingConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ paid?: string; cancelled?: string }>;
}) {
  const { reference } = await params;
  const query = await searchParams;
  const settings = await getSettings();
  const tz = settings.timezone;

  const booking = await prisma.booking.findUnique({
    where: { reference },
    include: { service: true, staff: true, client: { select: { id: true, name: true } }, payments: true },
  });
  if (!booking) notFound();

  const user = await getAuthUser();
  const isOwner = user?.id === booking.clientId;
  const activePayment = booking.payments.find((p) => p.status !== "REFUNDED");
  const canPayNow =
    isOwner && env.paymentsMode !== "disabled" && booking.paymentPolicy !== "NONE" && booking.status === "PENDING" && activePayment?.status !== "PAID";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader businessName={settings.name} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
        {query.paid === "1" && (
          <div className="mb-6">
            <Alert tone="success" title="Pago completado">
              Hemos recibido tu pago. Tu reserva queda confirmada y te hemos enviado el justificante por correo.
            </Alert>
          </div>
        )}
        {query.cancelled === "1" && (
          <div className="mb-6">
            <Alert tone="warning" title="Pago cancelado">
              Has cancelado el proceso de pago. Tu reserva sigue pendiente: puedes reintentarlo cuando quieras.
            </Alert>
          </div>
        )}

        <div className="mb-6 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
            <IconCheck className="h-7 w-7" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            {booking.status === "CANCELLED" ? "Reserva cancelada" : booking.status === "PENDING" ? "Reserva pendiente de pago" : "Reserva confirmada"}
          </h1>
          <p className="mt-1 text-slate-600">
            Código de reserva <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold">{booking.reference}</code>
          </p>
        </div>

        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: booking.service.color }}>
                <IconCalendar />
              </span>
              <div>
                <p className="font-semibold text-slate-900">{booking.service.name}</p>
                <p className="text-sm text-slate-500">{booking.durationMinutes} min de tratamiento</p>
              </div>
            </div>
            <StatusBadge status={booking.status} />
          </div>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail icon={<IconCalendar className="h-4 w-4" />} label="Fecha" value={<span className="capitalize">{fmtDateLong(booking.startsAt, tz)}</span>} />
              <Detail icon={<IconClock className="h-4 w-4" />} label="Hora" value={`${fmtTime(booking.startsAt, tz)} · ${booking.durationMinutes} min`} />
              <Detail icon={<IconUser className="h-4 w-4" />} label="Profesional" value={booking.staff.name} />
              <Detail icon={<IconBanknote className="h-4 w-4" />} label="Importe en centro" value={formatCents(booking.priceCents, settings.currency)} />
            </div>

            {booking.paymentPolicy !== "NONE" && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-700">{PAYMENT_POLICY_LABELS[booking.paymentPolicy as PaymentPolicy]}</p>
                  <p className="text-slate-500">
                    {formatCents(booking.paymentPolicy === "FULL" ? booking.priceCents : (booking.depositCents ?? 0), settings.currency)} ·{" "}
                    {activePayment?.type === "FULL" ? "pago completo" : "señal"}
                  </p>
                </div>
                <PaymentBadge status={booking.paymentStatus} />
              </div>
            )}

            {booking.cancelReason && (
              <Alert tone="warning" title="Cancelada">
                {booking.cancelReason}
              </Alert>
            )}

            {canPayNow && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
                <p className="text-sm text-amber-900">
                  Completa el pago para <strong>confirmar tu cita</strong>. Sin señal, la reserva puede caducar.
                </p>
                <PayDepositButton bookingId={booking.id} />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {isOwner && (
            <>
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Gestionar mis citas
              </Link>
              {["PENDING", "CONFIRMED"].includes(booking.status) && (
                <Link
                  href={`/book?reschedule=${booking.id}`}
                  className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reprogramar
                </Link>
              )}
            </>
          )}
          {!isOwner && (
            <Link href="/book" className="inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800">
              Reservar otra cita
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-3">
      <span className="mt-0.5 text-slate-400">{icon}</span>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}
