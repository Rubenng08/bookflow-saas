"use client";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: TabItem<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
            value === t.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={`rounded-full px-1.5 text-xs ${value === t.value ? "bg-teal-50 text-teal-700" : "bg-slate-200 text-slate-600"}`}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { tone: string; label: string }> = {
    PENDING: { tone: "bg-amber-50 text-amber-800 border-amber-200", label: "Pendiente" },
    CONFIRMED: { tone: "bg-emerald-50 text-emerald-800 border-emerald-200", label: "Confirmada" },
    CANCELLED: { tone: "bg-rose-50 text-rose-800 border-rose-200", label: "Cancelada" },
    COMPLETED: { tone: "bg-sky-50 text-sky-800 border-sky-200", label: "Completada" },
    NO_SHOW: { tone: "bg-orange-50 text-orange-800 border-orange-200", label: "No asistió" },
  };
  const entry = map[status] ?? { tone: "bg-slate-100 text-slate-700 border-slate-200", label: status };
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${entry.tone}`}>{entry.label}</span>;
}

export function PaymentBadge({ status }: { status: string }) {
  const map: Record<string, { tone: string; label: string }> = {
    UNPAID: { tone: "bg-slate-100 text-slate-600 border-slate-200", label: "Pago en centro" },
    PENDING: { tone: "bg-amber-50 text-amber-800 border-amber-200", label: "Pago pendiente" },
    PAID: { tone: "bg-emerald-50 text-emerald-800 border-emerald-200", label: "Pagado" },
    REFUNDED: { tone: "bg-violet-50 text-violet-800 border-violet-200", label: "Reembolsado" },
  };
  const entry = map[status] ?? { tone: "bg-slate-100 text-slate-700 border-slate-200", label: status };
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${entry.tone}`}>{entry.label}</span>;
}
