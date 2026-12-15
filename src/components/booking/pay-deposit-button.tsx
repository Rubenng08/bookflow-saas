"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { IconBanknote } from "@/components/icons";

/** Starts the checkout flow for a booking's pending payment. */
export function PayDepositButton({ bookingId, label = "Pagar señal", variant = "primary" }: { bookingId: string; label?: string; variant?: "primary" | "secondary" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      {error && <p className="mb-2 text-sm text-rose-600">{error}</p>}
      <Button
        variant={variant}
        loading={loading}
        onClick={async () => {
          setLoading(true);
          setError(null);
          try {
            const data = await api<{ checkoutUrl: string }>(`/api/bookings/${bookingId}/pay`, { method: "POST" });
            if (data.checkoutUrl.startsWith("http")) window.location.href = data.checkoutUrl;
            else router.push(data.checkoutUrl);
          } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo iniciar el pago.");
          } finally {
            setLoading(false);
          }
        }}
      >
        <IconBanknote className="h-4 w-4" /> {label}
      </Button>
    </div>
  );
}
