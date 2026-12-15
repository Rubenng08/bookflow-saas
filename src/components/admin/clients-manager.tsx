"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { formatCents } from "@/lib/money";
import { fmtDateTime } from "@/lib/time";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input, TextArea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/tabs";
import { IconSearch } from "@/components/icons";

interface ClientRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  internalNotes: string | null;
  createdAt: string;
  stats: { totalBookings: number; completed: number; cancelled: number; lastVisit: string | null; nextBooking: string | null; totalPaidCents: number };
}

interface ClientDetail {
  client: ClientRow;
  stats: { totalBookings: number; completed: number; cancelled: number; totalPaidCents: number };
  bookings: {
    id: string;
    reference: string;
    startsAt: string;
    status: string;
    paymentStatus: string;
    priceCents: number;
    serviceName: string;
    staffName: string;
    paidCents: number;
  }[];
}

export function ClientsManager({ tz, currency }: { tz: string; currency: string }) {
  const [q, setQ] = useState("");
  const [clients, setClients] = useState<ClientRow[] | null>(null);
  const [detail, setDetail] = useState<ClientDetail | null>(null);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (search: string) => {
    setClients(null);
    try {
      const params = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
      const data = await api<{ clients: ClientRow[] }>(`/api/admin/clients${params}`);
      setClients(data.clients);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los clientes.");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(q), q ? 350 : 0);
    return () => clearTimeout(t);
  }, [q, load]);

  async function openDetail(id: string) {
    try {
      const data = await api<ClientDetail>(`/api/admin/clients/${id}`);
      setDetail(data);
      setNotes(data.client.internalNotes ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cargar la ficha del cliente.");
    }
  }

  async function saveNotes() {
    if (!detail) return;
    setSavingNotes(true);
    try {
      await api(`/api/admin/clients/${detail.client.id}`, {
        method: "PATCH",
        body: JSON.stringify({ internalNotes: notes }),
      });
      await load(q);
      await openDetail(detail.client.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron guardar las notas.");
    } finally {
      setSavingNotes(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input className="pl-9" placeholder="Buscar cliente por nombre o correo..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {error && <Alert>{error}</Alert>}
      {clients === null && <Skeleton className="h-48" />}
      {clients?.length === 0 && <EmptyState title="Sin resultados" description="Prueba con otro nombre o correo." />}
      {clients && clients.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-4 py-3">Cliente</th>
                <th className="hidden px-4 py-3 sm:table-cell">Teléfono</th>
                <th className="px-4 py-3">Citas</th>
                <th className="hidden px-4 py-3 md:table-cell">Completadas</th>
                <th className="hidden px-4 py-3 md:table-cell">Gasto</th>
                <th className="hidden px-4 py-3 lg:table-cell">Próxima cita</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <button className="text-left font-medium text-slate-800 hover:underline" onClick={() => void openDetail(c.id)}>
                      {c.name}
                    </button>
                    <p className="text-xs text-slate-400">{c.email}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.stats.totalBookings}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                    {c.stats.completed}
                    {c.stats.cancelled > 0 && <span className="ml-2 text-xs text-rose-500">{c.stats.cancelled} canceladas</span>}
                  </td>
                  <td className="hidden px-4 py-3 font-semibold text-slate-900 md:table-cell">{formatCents(c.stats.totalPaidCents, currency)}</td>
                  <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">
                    {c.stats.nextBooking ? <span className="capitalize">{fmtDateTime(new Date(c.stats.nextBooking), tz)}</span> : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => void openDetail(c.id)}>
                      Ficha
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `Ficha de ${detail.client.name}` : ""}
        wide
        footer={
          <>
            <Button variant="outline" onClick={() => setDetail(null)}>Cerrar</Button>
            <Button loading={savingNotes} onClick={() => void saveNotes()}>Guardar notas</Button>
          </>
        }
      >
        {detail && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3">
                <p className="text-xs uppercase tracking-wide text-slate-400">Contacto</p>
                <p className="mt-1 font-medium text-slate-800">{detail.client.email}</p>
                <p className="text-slate-500">{detail.client.phone ?? "Sin teléfono"}</p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3">
                <p className="text-xs uppercase tracking-wide text-slate-400">Resumen</p>
                <p className="mt-1 text-slate-700">
                  {detail.stats.totalBookings} citas · {detail.stats.completed} completadas · {detail.stats.cancelled} canceladas
                </p>
                <p className="text-slate-500">Gasto acumulado: {formatCents(detail.stats.totalPaidCents, currency)}</p>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Notas internas (no visibles para el cliente)</p>
              <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Preferencias, historial relevante, avisos..." />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Historial de citas</p>
              <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                {detail.bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-700">{b.serviceName}</p>
                      <p className="truncate text-xs text-slate-400">
                        <span className="capitalize">{fmtDateTime(new Date(b.startsAt), tz)}</span> · {b.staffName} · {b.reference}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
                {detail.bookings.length === 0 && <p className="text-slate-500">Sin citas todavía.</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
