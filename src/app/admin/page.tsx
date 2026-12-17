import { getDashboardMetrics } from "@/server/services/metrics.service";
import { formatCents } from "@/lib/money";
import { fmtTime, WEEKDAY_LABELS, weekdayOfDateStr } from "@/lib/time";
import { SectionTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/tabs";
import { IconBell, IconCalendar, IconBanknote, IconArrowRight, IconUsers } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resumen · Panel" };

export default async function AdminOverviewPage() {
  const m = await getDashboardMetrics();

  const maxWeek = Math.max(1, ...m.weekCounts.map((d) => d.count));
  const weekLabels = ["L", "M", "X", "J", "V", "S", "D"];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Resumen del negocio</h1>
        <p className="mt-1 text-slate-600">Actividad de hoy, esta semana y KPIs del mes.</p>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Citas hoy" value={String(m.appointmentsToday)} icon={<IconCalendar className="h-5 w-5" />} tone="teal" />
        <Kpi label="Citas esta semana" value={String(m.appointmentsThisWeek)} icon={<IconArrowRight className="h-5 w-5" />} tone="sky" />
        <Kpi label="Ingresos estimados (mes)" value={formatCents(m.estimatedRevenueMonthCents, m.currency)} icon={<IconBanknote className="h-5 w-5" />} tone="emerald" />
        <Kpi label="Cobrado (mes)" value={formatCents(m.collectedMonthCents, m.currency)} icon={<IconBanknote className="h-5 w-5" />} tone="teal" />
        <Kpi label="Tasa de cancelación (30d)" value={`${m.cancellationRate}%`} icon={<IconArrowRight className="h-5 w-5 -rotate-90" />} tone={m.cancellationRate > 15 ? "rose" : "neutral"} />
        <Kpi label="Recordatorios próximos 24h" value={String(m.remindersNext24h)} icon={<IconBell className="h-5 w-5" />} tone="amber" />
        <Kpi label="Clientes nuevos (mes)" value={String(m.newClientsMonth)} icon={<IconUsers className="h-5 w-5" />} tone="violet" />
        <Kpi label="Servicio más vendido (30d)" value={m.topServices[0]?.name ?? "—"} icon={<IconUsers className="h-5 w-5" />} tone="neutral" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Week chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1">
          <p className="mb-1 font-semibold text-slate-900">Citas por día</p>
          <p className="mb-5 text-xs text-slate-400">Semana actual (lunes a domingo)</p>
          <div className="flex h-40 items-end justify-between gap-2">
            {m.weekCounts.map((d, i) => {
              const isToday = i === m.weekCounts.findIndex((x) => x.date === m.weekCounts.find((y) => y.count === d.count && y.date === d.date)?.date);
              return (
                <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-600">{d.count || ""}</span>
                  <div
                    className={`w-full rounded-t-md transition-all ${weekdayOfDateStr(d.date) === new Date().getDay() ? "bg-teal-600" : "bg-teal-200"}`}
                    style={{ height: `${Math.max(4, (d.count / maxWeek) * 110)}px` }}
                    title={`${d.count} citas`}
                  />
                  <span className="text-xs text-slate-400">{weekLabels[(weekdayOfDateStr(d.date) + 6) % 7]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Today's schedule */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1">
          <p className="mb-1 font-semibold text-slate-900">Agenda de hoy</p>
          <p className="mb-4 text-xs text-slate-400">{m.appointmentsToday} citas</p>
          <div className="space-y-2.5">
            {m.todaySchedule.slice(0, 7).map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2 text-sm">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="font-mono font-semibold text-teal-800">{fmtTime(new Date(b.startsAt), m.timezone)}</span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800">{b.clientName}</p>
                    <p className="truncate text-xs text-slate-500">
                      {b.serviceName} · {b.staffName}
                    </p>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
            {m.todaySchedule.length === 0 && <EmptyState title="Sin citas hoy" description="Disfruta del descanso." />}
          </div>
        </div>

        {/* Upcoming + top services */}
        <div className="space-y-6 xl:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="mb-1 font-semibold text-slate-900">Próximas citas</p>
            <p className="mb-4 text-xs text-slate-400">Siguientes confirmadas y pendientes</p>
            <div className="space-y-2.5">
              {m.upcoming.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800">{b.clientName}</p>
                    <p className="truncate text-xs text-slate-500">
                      {b.serviceName} · {b.staffName}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-500">{fmtTime(new Date(b.startsAt), m.timezone)}</span>
                </div>
              ))}
              {m.upcoming.length === 0 && <p className="text-sm text-slate-500">Sin citas próximas.</p>}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle>Servicios top (30 días)</SectionTitle>
            <div className="space-y-2.5">
              {m.topServices.map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="flex-1 truncate text-sm text-slate-700">{s.name}</span>
                  <span className="text-sm font-semibold text-slate-900">{s.count}</span>
                </div>
              ))}
              {m.topServices.length === 0 && <p className="text-sm text-slate-500">Sin datos todavía.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, icon, tone }: { label: string; value: string; icon: React.ReactNode; tone: string }) {
  const tones: Record<string, string> = {
    teal: "bg-teal-50 text-teal-700",
    sky: "bg-sky-50 text-sky-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
    violet: "bg-violet-50 text-violet-700",
    neutral: "bg-slate-100 text-slate-600",
  };
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone] ?? tones.neutral}`}>{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <p className="truncate text-xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
