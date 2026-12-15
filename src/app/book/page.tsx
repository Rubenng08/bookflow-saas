import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { dateStrInZone } from "@/lib/time";
import { env } from "@/lib/env";
import { getAuthUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings.service";
import { getBookingForActor } from "@/server/services/booking.service";
import { SiteHeader } from "@/components/site/site-header";
import { BookingWizard, type RescheduleOf } from "@/components/booking/booking-wizard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reservar cita" };

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; t?: string; staff?: string; reschedule?: string }>;
}) {
  const params = await searchParams;
  const settings = await getSettings();
  const [services, staff, user] = await Promise.all([
    prisma.service.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.staff.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
    getAuthUser(),
  ]);

  let rescheduleOf: RescheduleOf | undefined;
  if (params.reschedule) {
    if (!user) {
      redirect(`/login?next=${encodeURIComponent(`/book?reschedule=${params.reschedule}`)}`);
    }
    try {
      const booking = await getBookingForActor(user, params.reschedule);
      rescheduleOf = {
        id: booking.id,
        serviceId: booking.serviceId,
        serviceName: booking.service.name,
        startsAt: booking.startsAt.toISOString(),
        staffName: booking.staff.name,
      };
    } catch {
      notFound();
    }
  }

  const todayStr = dateStrInZone(new Date(), settings.timezone);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader businessName={settings.name} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{rescheduleOf ? "Reprogramar cita" : "Reserva tu cita"}</h1>
          <p className="mt-2 text-slate-600">Disponibilidad en tiempo real — si un hueco aparece, está libre de verdad.</p>
        </div>
        <BookingWizard
          services={services.map((s) => ({
            id: s.id,
            name: s.name,
            description: s.description,
            durationMinutes: s.durationMinutes,
            priceCents: s.priceCents,
            paymentPolicy: s.paymentPolicy,
            depositCents: s.depositCents,
            color: s.color,
          }))}
          staff={staff.map((s) => ({ id: s.id, name: s.name, title: s.title, color: s.color }))}
          tz={settings.timezone}
          currency={settings.currency}
          authed={Boolean(user)}
          paymentsMode={env.paymentsMode}
          todayStr={todayStr}
          initial={{ serviceId: params.service, startsAt: params.t, staffId: params.staff }}
          rescheduleOf={rescheduleOf}
        />
      </main>
    </div>
  );
}
