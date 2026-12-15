"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { formatCents } from "@/lib/money";
import { fmtDateLong, fmtTime } from "@/lib/time";
import { PAYMENT_POLICY_LABELS, type PaymentPolicy } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { Tabs, PaymentBadge, StatusBadge } from "@/components/ui/tabs";
import { TextArea } from "@/components/ui/form";
import { IconBanknote, IconCalendar, IconRefresh, IconUser, IconX } from "@/components/icons";
import { PayDepositButton } from "@/components/booking/pay-deposit-button";

type Scope = "upcoming" | "completed" | "cancelled";

interface ClientBooking {
  id: string;
  reference: string;
  status: string;
  paymentStatus: string;
  startsAt: string;
  durationMinutes: number;
  priceCents: number;
  depositCents: number | null;
  paymentPolicy: string;
  notes: string | null;
  cancelReason: string | null;
  service: { name: string; color: string };
  staff: { name: string; color: string };
  payments: { status: string; amountCents: number }[];
}

export function MyBookings({ tz, currency, initialScope = "upcoming" }: { tz: string; currency: string; initialScope?: Scope }) {
  const router = useRouter();
  const [scope, setScope] = useState<Scope>(initialScope);
  const [bookings, setBookings] = useState<ClientBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<ClientBooking | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setBookings(null);
    setError(null);
    api<{ bookings: ClientBooking[] }>(`/api/bookings?scope=${scope}`)
      .then((data) => {
        if (!cancelled) setBookings(data.bookings);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "No se pudieron cargar tus citas.");
      });
    return () => {
      cancelled = true;
    };
  }, [scope, router]);

  async function confirmCancel() {
    if (!cancelling) return;
    setCancelLoading(true);
    setCancelError(null);
    try {
      await api(`/api/bookings/${cancelling.id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: cancelReason || undefined }),
      });
      setCancelling(null);
      setCancelReason("");
      setBookings(null);
      // refresh current scope
      const data = await api<{ bookings: ClientBooking[] }>(`/api/bookings?scope=${scope}`);
      setBookings(data.bookings);
      router.refresh();
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : "No se pudo cancelar la cita.");
    } finally {
      setCancelLoading(false);
    }
  }

  const canCancel = (b: ClientBooking) => ["PENDING", "CONFIRMED"].includes(b.status);

  return (
    <div>
      <Tabs
        value={scope}
        onChange={setScope}
        tabs={[
          { value: "upcoming", label: "Próximas" },
          { value: "completed", label: "Completadas" },
          { value: "cancelled", label: "Canceladas" },
        ]}
      />

      <div className="mt-6 space-y-4">
        {error && <Alert>{error}</Alert>}
        {bookings === null && !error && (
          <div className="space-y-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        )}
        {bookings?.length === 0 && (
          <EmptyState
            icon={<IconCalendar className="h-8 w-8" />}
            title={scope === "upcoming" ? "No tienes citas próximas" : scope === "completed" ? "Todavía no tienes citas completadas" : "Sin cancelaciones"}
            description={scope === "upcoming" ? "Reserva tu próxima visita en menos de un minuto." : undefined}
            action={
              scope === "upcoming" ? (
                <Link href="/book" className="inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800">
                  Reservar cita
                </Link>
              ) : undefined
            }
          />
        )}
        {bookings?.map((b) => (
          <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: b.service.color }}>
                  <IconCalendar />
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{b.service.name}</p>
                  <p className="text-sm text-slate-500">
                    <span className="capitalize">{fmtDateLong(new Date(b.startsAt), tz)}</span> · {fmtTime(new Date(b.startsAt), tz)} · {b.durationMinutes} min
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <StatusBadge status={b.status} />
                <span className="text-sm font-semibold text-slate-900">{formatCents(b.priceCents, currency)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
              <p className="flex items-center gap-1.5">
                <IconUser className="h-4 w-4" /> {b.staff.name}
              </p>
              <p className="font-mono text-xs">{b.reference}</p>
              {b.paymentPolicy !== "NONE" && (
                <p className="flex items-center gap-1.5">
                  <IconBanknote className="h-4 w-4" /> <PaymentBadge status={b.paymentStatus} />
                </p>
              )}
              {b.cancelReason && <p className="text-rose-600">{b.cancelReason}</p>}
            </div>

            {canCancel(b) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {b.paymentPolicy !== "NONE" && b.paymentStatus === "PENDING" && env().paymentsMode !== "disabled" && (
                  <PayDepositButton bookingId={b.id} variant="secondary" />
                )}
                <Link
                  href={`/book?reschedule=${b.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <IconRefresh className="h-3.5 w-3.5" /> Reprogramar
                </Link>
                <Button variant="ghost" size="sm" onClick={() => setCancelling(b)}>
                  <IconX className="h-3.5 w-3.5" /> Cancelar
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        title="Cancelar cita"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelling(null)} disabled={cancelLoading}>
              Volver
            </Button>
            <Button variant="danger" onClick={confirmCancel} loading={cancelLoading}>
              Sí, cancelar cita
            </Button>
          </>
        }
      >
        {cancelError && (
          <div className="mb-4">
            <Alert>{cancelError}</Alert>
          </div>
        )}
        <p className="text-sm text-slate-600">
          ¿Seguro que quieres cancelar tu cita de <strong>{cancelling?.service.name}</strong> del{" "}
          <strong className="capitalize">{cancelling ? fmtDateLong(new Date(cancelling.startsAt), tz) : ""}</strong> a las{" "}
          <strong>{cancelling ? fmtTime(new Date(cancelling.startsAt), tz) : ""}</strong>?
        </p>
        <p className="mt-3 text-sm text-slate-600">Puedes indicar un motivo (opcional):</p>
        <TextArea className="mt-2" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} maxLength={300} placeholder="Motivo de la cancelación" />
        {cancelling?.paymentPolicy === "DEPOSIT" && cancelling.payments.some((p) => p.status === "PAID") && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Has pagado una señal: el negocio gestionará su devolución siguiendo su política de cancelaciones.
          </p>
        )}
      </Modal>
    </div>
  );
}

// Tiny helper to read the payments mode on the client (bundled at build time).
function env() {
  return { paymentsMode: (process.env.NEXT_PUBLIC_PAYMENTS_MODE ?? "test") as string };
}
