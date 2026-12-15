"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api-client";
import { formatCents } from "@/lib/money";
import { fmtDateLong, fmtTime } from "@/lib/time";
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS, type BookingStatus } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input, Select, TextArea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { PaymentBadge, StatusBadge } from "@/components/ui/tabs";
import { IconCalendar, IconRefresh, IconSearch } from "@/components/icons";

interface AdminBooking {
  id: string;
  reference: string;
  status: string;
  paymentStatus: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  priceCents: number;
  depositCents: number | null;
  paymentPolicy: string;
  notes: string | null;
  internalNotes: string | null;
  cancelReason: string | null;
  service: { name: string; color: string };
  staff: { name: string; color: string };
  client: { name: string; email: string; phone: string | null };
  payments: { id: string; type: string; amountCents: number; status: string; paidAt: string | null }[];
}

interface BookingDetail extends AdminBooking {
  notifications: { type: string; status: string; toEmail: string; sentAt: string | null; subject: string }[];
}

const ACTION_LABELS: Partial<Record<BookingStatus, { label: string; variant: "primary" | "outline" | "danger" | "secondary" }>> = {
  CONFIRMED: { label: "Completar", variant: "secondary" },
  PENDING: { label: "Confirmar", variant: "primary" },
};

function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function AppointmentsManager({
  staff,
  services,
  tz,
  currency,
}: {
  staff: { id: string; name: string }[];
  services: { id: string; name: string }[];
  tz: string;
  currency: string;
}) {
  const [from, setFrom] = useState(todayISO(-7));
  const [to, setTo] = useState(todayISO(15));
  const [statuses, setStatuses] = useState<BookingStatus[]>([]);
  const [staffId, setStaffId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: AdminBooking[]; total: number; pageSize: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<BookingDetail | null>(null);
  const [detailNotes, setDetailNotes] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ from, to, page: String(page), pageSize: "40" });
      if (statuses.length) params.set("status", statuses.join(","));
      if (staffId) params.set("staffId", staffId);
      if (serviceId) params.set("serviceId", serviceId);
      if (q.trim()) params.set("q", q.trim());
      const result = await api<{ items: AdminBooking[]; total: number; pageSize: number }>(`/api/admin/appointments?${params}`);
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar las citas.");
    } finally {
      setLoading(false);
    }
  }, [from, to, statuses, staffId, serviceId, q, page]);

  useEffect(() => {
    const t = setTimeout(() => void load(), q ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  async function changeStatus(booking: AdminBooking, status: BookingStatus) {
    setBusy(`${booking.id}:${status}`);
    setActionError(null);
    try {
      await api(`/api/admin/appointments/${booking.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
      if (detail?.id === booking.id) await openDetail(booking.id);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "No se pudo actualizar el estado.");
    } finally {
      setBusy(null);
    }
  }

  async function saveNotes() {
    if (!detail) return;
    setBusy("notes");
    setActionError(null);
    try {
      await api(`/api/admin/appointments/${detail.id}`, {
        method: "PATCH",
        body: JSON.stringify({ internalNotes: detailNotes }),
      });
      await openDetail(detail.id);
      await load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "No se pudieron guardar las notas.");
    } finally {
      setBusy(null);
    }
  }

  async function refund(paymentId: string) {
    if (!detail) return;
    setBusy(`refund:${paymentId}`);
    setActionError(null);
    try {
      await api(`/api/admin/payments/${paymentId}/refund`, { method: "POST" });
      await openDetail(detail.id);
      await load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "No se pudo reembolsar el pago.");
    } finally {
      setBusy(null);
    }
  }

  async function openDetail(id: string) {
    const result = await api<{ booking: BookingDetail }>(`/api/admin/appointments/${id}`);
    setDetail(result.booking);
    setDetailNotes(result.booking.internalNotes ?? "");
    setActionError(null);
  }

  const grouped = useMemo(() => {
    if (!data) return [];
    const groups = new Map<string, AdminBooking[]>();
    for (const b of data.items) {
      const day = b.startsAt.slice(0, 10);
      const list = groups.get(day) ?? [];
      list.push(b);
      groups.set(day, list);
    }
    return [...groups.entries()];
  }, [data]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Desde</label>
            <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Hasta</label>
            <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Profesional</label>
            <Select value={staffId} onChange={(e) => { setStaffId(e.target.value); setPage(1); }}>
              <option value="">Todos</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Servicio</label>
            <Select value={serviceId} onChange={(e) => { setServiceId(e.target.value); setPage(1); }}>
              <option value="">Todos</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {BOOKING_STATUSES.map((s) => {
            const active = statuses.includes(s);
            return (
              <button
                key={s}
                onClick={() => {
                  setPage(1);
                  setStatuses((prev) => (active ? prev.filter((x) => x !== s) : [...prev, s]));
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                }`}
              >
                {BOOKING_STATUS_LABELS[s]}
              </button>
            );
          })}
        </div>
        <div className="relative mt-3">
          <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Buscar por cliente, correo o código de reserva..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {error && <Alert>{error}</Alert>}
      {actionError && <Alert>{actionError}</Alert>}

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-32" />
        </div>
      )}

      {!loading && grouped.length === 0 && (
        <EmptyState icon={<IconCalendar className="h-8 w-8" />} title="Sin citas en este rango" description="Ajusta los filtros o amplía el rango de fechas." />
      )}

      {!loading &&
        grouped.map(([day, items]) => (
          <div key={day}>
            <p className="mb-2 px-1 text-sm font-semibold capitalize text-slate-500">
              {(() => {
                const [y, m, d] = day.split("-").map(Number);
                return new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
              })()}
              <span className="ml-2 text-slate-400">· {items.length} citas</span>
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
                    <th className="px-4 py-3">Hora</th>
                    <th className="px-4 py-3">Cliente</th>
                    <th className="hidden px-4 py-3 md:table-cell">Servicio</th>
                    <th className="hidden px-4 py-3 lg:table-cell">Profesional</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Pago</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((b) => (
                    <tr key={b.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono font-semibold text-teal-800">{fmtTime(new Date(b.startsAt), tz)}</td>
                      <td className="px-4 py-3">
                        <button className="text-left font-medium text-slate-800 hover:underline" onClick={() => void openDetail(b.id)}>
                          {b.client.name}
                        </button>
                        <p className="hidden text-xs text-slate-400 sm:block">{b.client.email}</p>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.service.color }} />
                          {b.service.name}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{b.staff.name}</td>
                      <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        {b.paymentPolicy === "NONE" ? (
                          <span className="text-xs text-slate-400">{formatCents(b.priceCents, currency)} en centro</span>
                        ) : (
                          <PaymentBadge status={b.paymentStatus} />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {b.status === "PENDING" && (
                            <Button size="sm" loading={busy === `${b.id}:CONFIRMED`} onClick={() => void changeStatus(b, "CONFIRMED")}>
                              Confirmar
                            </Button>
                          )}
                          {b.status === "CONFIRMED" && (
                            <Button size="sm" variant="secondary" loading={busy === `${b.id}:COMPLETED`} onClick={() => void changeStatus(b, "COMPLETED")}>
                              Completar
                            </Button>
                          )}
                          {["PENDING", "CONFIRMED"].includes(b.status) && (
                            <Button size="sm" variant="ghost" loading={busy === `${b.id}:NO_SHOW`} onClick={() => void changeStatus(b, "NO_SHOW")}>
                              No acudió
                            </Button>
                          )}
                          {["PENDING", "CONFIRMED"].includes(b.status) && (
                            <Button size="sm" variant="ghost" className="text-rose-600 hover:bg-rose-50" loading={busy === `${b.id}:CANCELLED`} onClick={() => void changeStatus(b, "CANCELLED")}>
                              Cancelar
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => void openDetail(b.id)}>
                            Ver
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {!loading && data && data.total > data.pageSize && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>
            {data.total} citas · página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Anterior
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Siguiente
            </Button>
          </div>
        </div>
      )}

      {/* Detail modal */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `Reserva ${detail.reference}` : ""}
        wide
        footer={
          <>
            <Button variant="outline" onClick={() => setDetail(null)}>Cerrar</Button>
            <Button loading={busy === "notes"} onClick={() => void saveNotes()}>Guardar notas</Button>
          </>
        }
      >
        {detail && (
          <div className="space-y-5 text-sm">
            {actionError && <Alert>{actionError}</Alert>}
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={detail.status} />
              <PaymentBadge status={detail.paymentStatus} />
              <span className="text-slate-500">
                <span className="capitalize">{fmtDateLong(new Date(detail.startsAt), tz)}</span> · {fmtTime(new Date(detail.startsAt), tz)} ·{" "}
                {detail.durationMinutes} min
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoBlock title="Cliente">
                <p className="font-medium text-slate-800">{detail.client.name}</p>
                <p className="text-slate-500">{detail.client.email}</p>
                {detail.client.phone && <p className="text-slate-500">{detail.client.phone}</p>}
              </InfoBlock>
              <InfoBlock title="Servicio">
                <p className="font-medium text-slate-800">{detail.service.name}</p>
                <p className="text-slate-500">
                  {detail.staff.name} · {formatCents(detail.priceCents, currency)}
                </p>
                {detail.paymentPolicy !== "NONE" && (
                  <p className="text-slate-500">
                    {detail.paymentPolicy === "FULL" ? "Pago completo" : `Señal ${formatCents(detail.depositCents ?? 0, currency)}`}
                  </p>
                )}
              </InfoBlock>
            </div>

            {detail.notes && (
              <InfoBlock title="Notas del cliente">
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">{detail.notes}</p>
              </InfoBlock>
            )}
            {detail.cancelReason && <Alert tone="warning" title="Cancelada">{detail.cancelReason}</Alert>}

            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Notas internas</p>
              <TextArea value={detailNotes} onChange={(e) => setDetailNotes(e.target.value)} placeholder="Notas visibles solo para el equipo..." />
            </div>

            {detail.payments.length > 0 && (
              <InfoBlock title="Pagos">
                <div className="space-y-2">
                  {detail.payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                      <div>
                        <p className="font-medium text-slate-800">
                          {formatCents(p.amountCents, currency)} · {p.type === "FULL" ? "pago completo" : "señal"} · {p.status}
                        </p>
                        <p className="text-xs text-slate-400">
                          {p.paidAt ? `Pagado el ${new Date(p.paidAt).toLocaleDateString("es-ES")}` : "Sin fecha de pago"}
                        </p>
                      </div>
                      {p.status === "PAID" && (
                        <Button size="sm" variant="outline" loading={busy === `refund:${p.id}`} onClick={() => void refund(p.id)}>
                          Reembolsar
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </InfoBlock>
            )}

            {detail.notifications.length > 0 && (
              <InfoBlock title="Notificaciones enviadas">
                <div className="space-y-1.5 text-xs">
                  {detail.notifications.map((n, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                      <span className="truncate text-slate-600">{n.subject}</span>
                      <span className={`ml-3 shrink-0 font-medium ${n.status === "SENT" ? "text-emerald-600" : "text-amber-600"}`}>{n.status}</span>
                    </div>
                  ))}
                </div>
              </InfoBlock>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      {children}
    </div>
  );
}
