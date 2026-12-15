import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCents } from "@/lib/money";
import { IconArrowRight, IconBanknote, IconBell, IconCalendar, IconCheck, IconClock, IconSparkles, IconUser } from "@/components/icons";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/footer";
import { getSettings } from "@/server/services/settings.service";
import { PAYMENT_POLICY_LABELS, type PaymentPolicy } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const settings = await getSettings();
  const [services, staffCount] = await Promise.all([
    prisma.service.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.staff.count({ where: { isActive: true } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader businessName={settings.name} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-white to-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
              <IconSparkles className="h-4 w-4" /> Reservas online 24/7 con confirmación inmediata
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Tu bienestar, reservado en <span className="text-teal-700">menos de un minuto</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Elige tu servicio, escoge el profesional y la hora que mejor te vengan. Con señal online opcional y recordatorios automáticos para que
              no se te olvide nada.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-teal-700 px-7 text-base font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
              >
                Reservar cita <IconArrowRight />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-white px-6 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Ya tengo cuenta
              </Link>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 text-sm">
              <div>
                <dt className="text-slate-500">Profesionales</dt>
                <dd className="text-xl font-bold text-slate-900">{staffCount}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Servicios</dt>
                <dd className="text-xl font-bold text-slate-900">{services.length}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Confirmación</dt>
                <dd className="text-xl font-bold text-slate-900">Inmediata</dd>
              </div>
            </dl>
          </div>

          {/* Decorative booking card preview */}
          <div className="hidden lg:block">
            <div className="rotate-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-teal-900/5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                    <IconCalendar />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Masaje deportivo</p>
                    <p className="text-sm text-slate-500">60 min · Ana Ruiz</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  Confirmada
                </span>
              </div>
              <div className="space-y-3 py-4 text-sm">
                {["Jueves, 18 de diciembre · 17:30", "Señal de 20,00 € pagada", "Recordatorio 24h antes", "Cancelación gratis hasta 12h antes"].map((t, i) => (
                  <p key={t} className="flex items-center gap-2.5 text-slate-600">
                    <IconCheck className="h-4 w-4 text-teal-600" /> {t}
                  </p>
                ))}
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-sm">
                <p className="flex items-center justify-between text-slate-500">
                  <span className="flex items-center gap-2">
                    <IconBanknote className="h-4 w-4" /> Total en centro
                  </span>
                  <span className="font-semibold text-slate-900">55,00 €</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Cómo funciona</h2>
          <p className="mt-3 text-slate-600">Tres pasos y listo. Sin llamadas, sin esperas.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { icon: <IconUser />, title: "1. Elige tu servicio", text: "Duración, precio y señal de cada tratamiento, siempre visibles." },
            { icon: <IconClock />, title: "2. Escoge tu hueco", text: "Solo verás horas realmente disponibles de tu profesional." },
            { icon: <IconBell />, title: "3. Confirmación y aviso", text: "Reserva al instante, pago de señal opcional y recordatorio antes de la cita." },
          ].map((s) => (
            <div key={s.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">{s.icon}</span>
              <h3 className="font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="servicios" className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Nuestros servicios</h2>
              <p className="mt-3 text-slate-600">Precios claros, sin sorpresas. Algunos servicios reservan con señal.</p>
            </div>
            <Link href="/book" className="inline-flex items-center gap-2 font-medium text-teal-700 hover:underline">
              Ver disponibilidad <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: s.color }}>
                  <IconCalendar />
                </div>
                <h3 className="font-semibold text-slate-900">{s.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{s.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="text-sm text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <IconClock className="h-4 w-4" /> {s.durationMinutes} min
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900">{formatCents(s.priceCents, settings.currency)}</p>
                  </div>
                  <div className="text-right">
                    {s.paymentPolicy !== "NONE" && (
                      <p className="text-xs text-amber-700">{PAYMENT_POLICY_LABELS[s.paymentPolicy as PaymentPolicy]}</p>
                    )}
                    {s.paymentPolicy === "DEPOSIT" && (
                      <p className="text-xs font-medium text-slate-500">Señal {formatCents(s.depositCents ?? 0, settings.currency)}</p>
                    )}
                    <Link
                      href={`/book?service=${s.id}`}
                      className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline"
                    >
                      Reservar <IconArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            {services.length === 0 && (
              <p className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                Todavía no hay servicios publicados. Vuelve pronto.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mt-auto">
        <SiteFooter businessName={settings.name} />
      </div>
    </div>
  );
}
