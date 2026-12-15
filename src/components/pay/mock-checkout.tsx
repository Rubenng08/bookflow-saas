"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { IconBanknote, IconCheck } from "@/components/icons";

/**
 * Simulated checkout (PAYMENTS_MODE=test).
 * Both outcomes travel through the signed-webhook pipeline
 * (/api/payments/mock/complete -> processProviderEvent), exactly like Stripe.
 */
export function MockCheckout({
  paymentId,
  bookingReference,
  amountLabel,
  serviceName,
  businessName,
}: {
  paymentId: string;
  bookingReference: string;
  amountLabel: string;
  serviceName: string;
  businessName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"success" | "fail" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function complete(outcome: "success" | "fail") {
    setLoading(outcome);
    setError(null);
    try {
      await api("/api/payments/mock/complete", {
        method: "POST",
        body: JSON.stringify({ paymentId, outcome }),
      });
      router.push(`/booking/${bookingReference}${outcome === "success" ? "?paid=1" : "?cancelled=1"}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo procesar el pago simulado.");
      setLoading(null);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xl">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">P</span>
        <div>
          <p className="text-sm font-semibold text-slate-900">Checkout de pruebas</p>
          <p className="text-xs text-slate-500">Pasarela simulada — no se realizará ningún cargo</p>
        </div>
      </div>

      <div className="px-6 py-6">
        {error && (
          <div className="mb-4">
            <Alert>{error}</Alert>
          </div>
        )}
        <p className="text-sm text-slate-500">Estás pagando a</p>
        <p className="text-lg font-semibold text-slate-900">{businessName}</p>

        <div className="my-5 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
          <p className="flex justify-between text-slate-600">
            <span>{serviceName}</span>
            <span className="font-medium text-slate-800">Reserva {bookingReference}</span>
          </p>
          <p className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <span className="flex items-center gap-2">
              <IconBanknote className="h-5 w-5 text-teal-700" /> Total
            </span>
            <span>{amountLabel}</span>
          </p>
        </div>

        <div className="space-y-3">
          <Button size="lg" className="w-full" loading={loading === "success"} onClick={() => complete("success")}>
            <IconCheck className="h-4 w-4" /> Pagar {amountLabel}
          </Button>
          <Button size="lg" variant="outline" className="w-full" loading={loading === "fail"} onClick={() => complete("fail")}>
            Simular un pago fallido
          </Button>
        </div>
        <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
          El resultado se envía por el mismo pipeline de webhook firmado que la pasarela real (firma HMAC + idempotencia por evento).
        </p>
      </div>
    </div>
  );
}
