"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiClientError } from "@/lib/api-client";
import { formatCents } from "@/lib/money";
import { dateStrPlusDays, fmtTime, minutesOfDayInZone, WEEKDAY_LABELS, weekdayOfDateStr } from "@/lib/time";
import { PAYMENT_POLICY_LABELS, type PaymentPolicy } from "@/lib/constants";
import { IconAlert, IconArrowRight, IconCalendar, IconCheck, IconClock, IconUser } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Field, TextArea } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/tabs";

export interface WizardService {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceCents: number;
  paymentPolicy: string;
  depositCents: number | null;
  color: string;
}

export interface WizardStaff {
  id: string;
  name: string;
  title: string | null;
  color: string;
}

export interface RescheduleOf {
  id: string;
  serviceId: string;
  serviceName: string;
  startsAt: string;
  staffName: string;
}

interface AvailabilityResponse {
  slots: { startsAt: string; staff: { id: string; name: string }[] }[];
}

const STEPS = ["Servicio", "Fecha y hora", "Confirmar"];
const DAYS_AHEAD = 21;

export function BookingWizard({
  services,
  staff,
  tz,
  currency,
  authed,
  paymentsMode,
  todayStr,
  initial,
  rescheduleOf,
}: {
  services: WizardService[];
  staff: WizardStaff[];
  tz: string;
  currency: string;
  authed: boolean;
  paymentsMode: string;
  todayStr: string;
  initial?: { serviceId?: string; startsAt?: string; staffId?: string };
  rescheduleOf?: RescheduleOf;
}) {
  const router = useRouter();

  const [step, setStep] = useState(rescheduleOf ? 2 : 1);
  const [service, setService] = useState<WizardService | null>(
    rescheduleOf ? (services.find((s) => s.id === rescheduleOf.serviceId) ?? null) : (services.find((s) => s.id === initial?.serviceId) ?? null),
  );
  const [staffFilter, setStaffFilter] = useState<string>(initial?.staffId ?? "any");
  const [dateStr, setDateStr] = useState(todayStr);
  const [slots, setSlots] = useState<AvailabilityResponse["slots"] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ startsAt: string; staffIds: string[]; staffName?: string } | null>(
    initial?.startsAt ? { startsAt: initial.startsAt, staffIds: [] } : null,
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dates = useMemo(() => Array.from({ length: DAYS_AHEAD }, (_, i) => dateStrPlusDays(todayStr, i)), [todayStr]);

  const loadSlots = useCallback(
    async (serviceId: string, date: string, staffId: string) => {
      setLoadingSlots(true);
      setSlotsError(null);
      setSlots(null);
      try {
        const params = new URLSearchParams({ serviceId, date });
        if (staffId !== "any") params.set("staffId", staffId);
        const data = await api<AvailabilityResponse>(`/api/availability?${params}`);
        setSlots(data.slots);
      } catch (e) {
        setSlotsError(e instanceof Error ? e.message : "No se pudo cargar la disponibilidad.");
      } finally {
        setLoadingSlots(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (step === 2 && service) void loadSlots(service.id, dateStr, staffFilter);
  }, [step, service, dateStr, staffFilter, loadSlots]);

  function pickService(s: WizardService) {
    setService(s);
    setSelected(null);
    setStep(2);
  }

  function pickSlot(slot: AvailabilityResponse["slots"][number]) {
    setSelected({ startsAt: slot.startsAt, staffIds: slot.staff.map((s) => s.id), staffName: slot.staff.map((s) => s.name).join(" · ") });
    setStep(3);
  }

  async function confirm() {
    if (!service || !selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const staffId = staffFilter !== "any" ? staffFilter : undefined;
      if (rescheduleOf) {
        const data = await api<{ booking: { reference: string } }>(`/api/bookings/${rescheduleOf.id}/reschedule`, {
          method: "POST",
          body: JSON.stringify({ startsAt: selected.startsAt, staffId }),
        });
        router.push(`/booking/${data.booking.reference}`);
        return;
      }

      const data = await api<{ booking: { id: string; reference: string }; paymentId: string | null }>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ serviceId: service.id, startsAt: selected.startsAt, staffId, notes: notes || undefined }),
      });

      if (data.paymentId && paymentsMode !== "disabled") {
        const pay = await api<{ checkoutUrl: string }>(`/api/bookings/${data.booking.id}/pay`, { method: "POST" });
        if (pay.checkoutUrl.startsWith("http")) {
          window.location.href = pay.checkoutUrl;
        } else {
          router.push(pay.checkoutUrl);
        }
        return;
      }
      router.push(`/booking/${data.booking.reference}`);
    } catch (e) {
      const message = e instanceof ApiClientError && e.status === 409 ? e.message : e instanceof Error ? e.message : "No se pudo completar la reserva.";
      setError(message);
      if (e instanceof ApiClientError && e.status === 409) {
        // Slot just got taken: go back and refresh availability.
        setStep(2);
        if (service) void loadSlots(service.id, dateStr, staffFilter);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const loginLink = `/login?next=${encodeURIComponent(
    `/book?service=${service?.id ?? ""}${selected ? `&t=${encodeURIComponent(selected.startsAt)}` : ""}${staffFilter !== "any" ? `&staff=${staffFilter}` : ""}`,
  )}`;

  const slotGroups = useMemo(() => {
    if (!slots) return [];
    const morning: typeof slots = [];
    const afternoon: typeof slots = [];
    for (const s of slots) {
      (minutesOfDayInZone(new Date(s.startsAt), tz) < 14 * 60 ? morning : afternoon).push(s);
    }
    return [
      { label: "Mañana", items: morning },
      { label: "Tarde", items: afternoon },
    ].filter((g) => g.items.length > 0);
  }, [slots, tz]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div>
        {/* Stepper */}
        <ol className="mb-8 flex items-center gap-2 text-sm">
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold ${
                  step > i + 1
                    ? "border-teal-600 bg-teal-600 text-white"
                    : step === i + 1
                      ? "border-teal-600 text-teal-700"
                      : "border-slate-300 text-slate-400"
                }`}
              >
                {step > i + 1 ? <IconCheck className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className={step === i + 1 ? "font-semibold text-slate-900" : "text-slate-500"}>{label}</span>
              {i < STEPS.length - 1 && <span className="mx-1 hidden h-px w-8 bg-slate-300 sm:block" />}
            </li>
          ))}
        </ol>

        {error && (
          <div className="mb-6">
            <Alert title="No se pudo continuar">{error}</Alert>
          </div>
        )}

        {rescheduleOf && step === 2 && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">Reprogramando tu cita de {rescheduleOf.serviceName}</p>
            <p className="mt-0.5">
              Actual: {fmtTime(new Date(rescheduleOf.startsAt), tz)} · {rescheduleOf.staffName}. Elige el nuevo hueco y la cita anterior quedará cancelada
              automáticamente.
            </p>
          </div>
        )}

        {/* STEP 1: service */}
        {step === 1 && (
          <div>
            <h2 className="mb-1 text-xl font-bold text-slate-900">Elige tu servicio</h2>
            <p className="mb-6 text-slate-600">Duración, precio y señal de cada tratamiento.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => pickService(s)}
                  className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-white" style={{ backgroundColor: s.color }}>
                    <IconCalendar />
                  </div>
                  <p className="font-semibold text-slate-900">{s.name}</p>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-600">{s.description}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <IconClock className="h-4 w-4" /> {s.durationMinutes} min
                    </span>
                    <span className="font-bold text-slate-900">{formatCents(s.priceCents, currency)}</span>
                  </div>
                  {s.paymentPolicy === "DEPOSIT" && (
                    <p className="mt-2 text-xs text-amber-700">Señal de {formatCents(s.depositCents ?? 0, currency)} al reservar</p>
                  )}
                  {s.paymentPolicy === "FULL" && <p className="mt-2 text-xs text-amber-700">Pago completo online al reservar</p>}
                </button>
              ))}
            </div>
            {services.length === 0 && <EmptyState title="No hay servicios disponibles" description="Vuelve a intentarlo en breve." />}
          </div>
        )}

        {/* STEP 2: staff + date + slots */}
        {step === 2 && service && (
          <div>
            <h2 className="mb-1 text-xl font-bold text-slate-900">Elige profesional y hora</h2>
            <p className="mb-6 text-slate-600">
              {service.name} · {service.durationMinutes} min · {formatCents(service.priceCents, currency)}
            </p>

            {/* Staff filter */}
            <div className="mb-6">
              <p className="mb-2 text-sm font-semibold text-slate-700">Profesional</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setStaffFilter("any")}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                    staffFilter === "any" ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  Cualquiera disponible
                </button>
                {staff.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStaffFilter(s.id)}
                    className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                      staffFilter === s.id ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Date chips */}
            <p className="mb-2 text-sm font-semibold text-slate-700">Fecha</p>
            <div className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
              {dates.map((d) => {
                const active = d === dateStr;
                const wd = WEEKDAY_LABELS[weekdayOfDateStr(d)].slice(0, 3);
                const day = Number(d.slice(8, 10));
                return (
                  <button
                    key={d}
                    onClick={() => setDateStr(d)}
                    className={`flex w-16 shrink-0 flex-col items-center rounded-xl border px-2 py-2.5 transition-colors ${
                      active ? "border-teal-600 bg-teal-700 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    <span className="text-xs capitalize opacity-80">{wd}</span>
                    <span className="text-lg font-bold">{day}</span>
                  </button>
                );
              })}
            </div>

            {/* Slots */}
            {loadingSlots && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            )}
            {!loadingSlots && slotsError && <Alert>{slotsError}</Alert>}
            {!loadingSlots && !slotsError && slotGroups.length === 0 && (
              <EmptyState
                icon={<IconCalendar className="h-8 w-8" />}
                title="Sin huecos este día"
                description="Prueba otra fecha o cambia de profesional."
              />
            )}
            {slotGroups.map((group) => (
              <div key={group.label} className="mb-5">
                <p className="mb-2 text-sm font-semibold text-slate-700">{group.label}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {group.items.map((slot) => {
                    const selectedSlot = selected?.startsAt === slot.startsAt;
                    return (
                      <button
                        key={slot.startsAt}
                        onClick={() => pickSlot(slot)}
                        className={`rounded-lg border px-2 py-2.5 text-sm font-semibold transition-colors ${
                          selectedSlot
                            ? "border-teal-600 bg-teal-700 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-700"
                        }`}
                      >
                        {fmtTime(new Date(slot.startsAt), tz)}
                        {staffFilter === "any" && slot.staff.length > 0 && (
                          <span className={`mt-0.5 block truncate text-[11px] font-normal ${selectedSlot ? "text-teal-100" : "text-slate-400"}`}>
                            {slot.staff.map((s) => s.name.split(" ")[0]).join(" · ")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <Button variant="ghost" onClick={() => setStep(1)} className="mt-2">
              Cambiar de servicio
            </Button>
          </div>
        )}

        {/* STEP 3: confirm */}
        {step === 3 && service && selected && (
          <div>
            <h2 className="mb-1 text-xl font-bold text-slate-900">Confirma tu reserva</h2>
            <p className="mb-6 text-slate-600">Revisa los detalles y confirma. Recibirás un correo con la confirmación.</p>

            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: service.color }}>
                    <IconCalendar />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{service.name}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {service.durationMinutes} min · {rescheduleOf ? "Reprogramación" : "Nueva reserva"}
                    </p>
                  </div>
                </div>
                <StatusBadge status={service.paymentPolicy === "NONE" ? "CONFIRMED" : "PENDING"} />
              </div>
              <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Profesional</dt>
                  <dd className="font-medium text-slate-900">{selected.staffName ?? staff.find((s) => s.id === staffFilter)?.name ?? "Primer disponible"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Fecha y hora</dt>
                  <dd className="font-medium text-slate-900">
                    <span className="capitalize">{dateStrHuman(dateStr, tz)}</span> · {fmtTime(new Date(selected.startsAt), tz)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Importe en centro</dt>
                  <dd className="font-medium text-slate-900">{formatCents(service.priceCents, currency)}</dd>
                </div>
                {service.paymentPolicy !== "NONE" && (
                  <div className="flex justify-between border-t border-slate-100 pt-2">
                    <dt className="text-slate-500">{PAYMENT_POLICY_LABELS[service.paymentPolicy as PaymentPolicy]}</dt>
                    <dd className="font-bold text-amber-700">
                      {formatCents(service.paymentPolicy === "FULL" ? service.priceCents : (service.depositCents ?? 0), currency)} ahora
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {authed ? (
              <>
                {!rescheduleOf && (
                  <Field label="Notas para el profesional (opcional)" hint="Molestias, preferencias o cualquier detalle útil.">
                    <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} placeholder="Ej. molestia lumbar desde la semana pasada" />
                  </Field>
                )}
                <div className="flex flex-wrap gap-3">
                  <Button size="lg" loading={submitting} onClick={confirm}>
                    {rescheduleOf ? "Confirmar nueva hora" : service.paymentPolicy === "NONE" ? "Confirmar reserva" : "Continuar al pago"}{" "}
                    <IconArrowRight className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => setStep(2)} disabled={submitting}>
                    Cambiar hora
                  </Button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-teal-200 bg-teal-50 p-5">
                <p className="flex items-center gap-2 font-semibold text-teal-900">
                  <IconUser className="h-5 w-5" /> Falta un paso
                </p>
                <p className="mt-1 text-sm text-teal-800">Inicia sesión (o crea tu cuenta en 20 segundos) para confirmar la reserva.</p>
                <Link
                  href={loginLink}
                  className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-teal-700 px-5 font-semibold text-white hover:bg-teal-800"
                >
                  Iniciar sesión y continuar <IconArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary rail */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">Tu reserva</p>
          <div className="mt-3 space-y-3 text-sm">
            <SummaryRow icon={<IconCalendar className="h-4 w-4" />} label="Servicio" value={service?.name ?? "—"} />
            <SummaryRow icon={<IconUser className="h-4 w-4" />} label="Profesional" value={staffFilter === "any" ? "Cualquiera" : (staff.find((s) => s.id === staffFilter)?.name ?? "—")} />
            <SummaryRow
              icon={<IconClock className="h-4 w-4" />}
              label="Cuándo"
              value={selected ? `${dateStrHuman(dateStr, tz)}, ${fmtTime(new Date(selected.startsAt), tz)}` : "Pendiente de elegir"}
            />
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base">
              <span className="text-slate-500">Total</span>
              <span className="font-bold text-slate-900">{service ? formatCents(service.priceCents, currency) : "—"}</span>
            </div>
            {service && service.paymentPolicy === "DEPOSIT" && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Se te pedirá una señal de {formatCents(service.depositCents ?? 0, currency)} para confirmar.
              </p>
            )}
            {service && service.paymentPolicy === "FULL" && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Se abona el importe completo online al reservar.</p>
            )}
          </div>
        </div>
        <p className="mt-3 flex items-start gap-2 px-1 text-xs leading-relaxed text-slate-500">
          <IconAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Cancelación gratuita respetando el plazo mínimo del negocio. Los huecos se verifican en tiempo real.
        </p>
      </aside>
    </div>
  );
}

function SummaryRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-slate-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="truncate font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}

function dateStrHuman(dateStr: string, _tz: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}
