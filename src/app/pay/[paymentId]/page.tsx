import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { formatCents } from "@/lib/money";
import { getSettings } from "@/server/services/settings.service";
import { MockCheckout } from "@/components/pay/mock-checkout";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pago de la reserva" };

export default async function PayPage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const settings = await getSettings();

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { booking: { include: { service: true } } },
  });
  if (!payment) notFound();

  // The mock checkout only exists in test mode.
  if (env.paymentsMode !== "test") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-slate-900">Este enlace de pago simulado no está activo</p>
          <p className="mt-2 text-sm text-slate-600">El entorno actual usa la pasarela real. Revisa la configuración de pagos.</p>
          <Link href="/dashboard" className="mt-4 inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            Ir a mis citas
          </Link>
        </div>
      </div>
    );
  }

  if (payment.status === "PAID") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <p className="font-semibold text-emerald-900">Este pago ya está completado</p>
          <Link
            href={`/booking/${payment.booking.reference}`}
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"
          >
            Ver mi reserva
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md">
        <MockCheckout
          paymentId={payment.id}
          bookingReference={payment.booking.reference}
          serviceName={payment.booking.service.name}
          amountLabel={formatCents(payment.amountCents, settings.currency)}
          businessName={settings.name}
        />
      </div>
    </div>
  );
}
