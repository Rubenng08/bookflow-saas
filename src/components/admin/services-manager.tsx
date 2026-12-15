"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { formatCents, parseEurosToCents } from "@/lib/money";
import { PAYMENT_POLICIES, PAYMENT_POLICY_LABELS, type PaymentPolicy } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Field, Input, Select, TextArea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";

interface AdminService {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  bufferMinutes: number;
  priceCents: number;
  paymentPolicy: string;
  depositCents: number | null;
  color: string;
  isActive: boolean;
}

const COLORS = ["#0d9488", "#0f766e", "#4f46e5", "#be185d", "#b45309", "#0369a1", "#7c3aed", "#dc2626"];

interface FormState {
  name: string;
  description: string;
  durationMinutes: string;
  bufferMinutes: string;
  price: string;
  paymentPolicy: PaymentPolicy;
  deposit: string;
  color: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  durationMinutes: "45",
  bufferMinutes: "10",
  price: "",
  paymentPolicy: "NONE",
  deposit: "",
  color: COLORS[0]!,
  isActive: true,
};

export function ServicesManager({ currency }: { currency: string }) {
  const [services, setServices] = useState<AdminService[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminService | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ services: AdminService[] }>("/api/admin/services");
      setServices(data.services);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los servicios.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(s: AdminService) {
    setEditing(s);
    setForm({
      name: s.name,
      description: s.description ?? "",
      durationMinutes: String(s.durationMinutes),
      bufferMinutes: String(s.bufferMinutes),
      price: (s.priceCents / 100).toFixed(2),
      paymentPolicy: s.paymentPolicy as PaymentPolicy,
      deposit: s.depositCents ? (s.depositCents / 100).toFixed(2) : "",
      color: s.color,
      isActive: s.isActive,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function save() {
    setFormError(null);
    const priceCents = parseEurosToCents(form.price);
    const depositCents = form.deposit ? parseEurosToCents(form.deposit) : null;
    if (priceCents === null) return setFormError("Precio inválido.");
    if (form.paymentPolicy === "DEPOSIT" && (depositCents === null || depositCents <= 0)) return setFormError("Indica la señal para la política de depósito.");

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        durationMinutes: Number(form.durationMinutes),
        bufferMinutes: Number(form.bufferMinutes),
        priceCents,
        paymentPolicy: form.paymentPolicy,
        depositCents: form.paymentPolicy === "DEPOSIT" ? depositCents : null,
        color: form.color,
        isActive: form.isActive,
      };
      if (editing) {
        await api(`/api/admin/services/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await api("/api/admin/services", { method: "POST", body: JSON.stringify(payload) });
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "No se pudo guardar el servicio.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(s: AdminService) {
    setToggling(s.id);
    try {
      // Send the full object with the flipped flag (PATCH expects a complete payload).
      await api(`/api/admin/services/${s.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: s.name,
          description: s.description ?? "",
          durationMinutes: s.durationMinutes,
          bufferMinutes: s.bufferMinutes,
          priceCents: s.priceCents,
          paymentPolicy: s.paymentPolicy,
          depositCents: s.depositCents,
          color: s.color,
          isActive: !s.isActive,
        }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo actualizar el servicio.");
    } finally {
      setToggling(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>Nuevo servicio</Button>
      </div>
      {error && <Alert>{error}</Alert>}
      {services === null && <Skeleton className="h-48" />}
      {services?.length === 0 && <EmptyState title="Sin servicios" description="Crea el primer servicio del negocio." />}
      {services && services.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-4 py-3">Servicio</th>
                <th className="hidden px-4 py-3 sm:table-cell">Duración</th>
                <th className="hidden px-4 py-3 md:table-cell">Margen</th>
                <th className="px-4 py-3">Precio</th>
                <th className="hidden px-4 py-3 md:table-cell">Pago</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className={`border-b border-slate-50 last:border-0 ${s.isActive ? "" : "opacity-60"}`}>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 font-medium text-slate-800">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{s.durationMinutes} min</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">+{s.bufferMinutes} min</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{formatCents(s.priceCents, currency)}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                    {s.paymentPolicy === "DEPOSIT" ? `Señal ${formatCents(s.depositCents ?? 0, currency)}` : PAYMENT_POLICY_LABELS[s.paymentPolicy as PaymentPolicy]}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {s.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                        Editar
                      </Button>
                      <Button size="sm" variant="ghost" loading={toggling === s.id} onClick={() => void toggle(s)}>
                        {s.isActive ? "Desactivar" : "Activar"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar servicio" : "Nuevo servicio"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button loading={saving} onClick={() => void save()}>{editing ? "Guardar cambios" : "Crear servicio"}</Button>
          </>
        }
      >
        {formError && (
          <div className="mb-4">
            <Alert>{formError}</Alert>
          </div>
        )}
        <Field label="Nombre">
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Masaje deportivo" />
        </Field>
        <Field label="Descripción">
          <TextArea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Qué incluye el servicio..." />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duración (min)">
            <Input type="number" min={5} max={480} step={5} value={form.durationMinutes} onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))} />
          </Field>
          <Field label="Margen entre citas (min)" hint="Tiempo de limpieza/descanso tras cada cita.">
            <Input type="number" min={0} max={120} step={5} value={form.bufferMinutes} onChange={(e) => setForm((f) => ({ ...f, bufferMinutes: e.target.value }))} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Precio (${currency === "EUR" ? "€" : currency})`}>
            <Input inputMode="decimal" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="45.00" />
          </Field>
          <Field label="Política de pago">
            <Select value={form.paymentPolicy} onChange={(e) => setForm((f) => ({ ...f, paymentPolicy: e.target.value as PaymentPolicy }))}>
              {PAYMENT_POLICIES.map((p) => (
                <option key={p} value={p}>{PAYMENT_POLICY_LABELS[p]}</option>
              ))}
            </Select>
          </Field>
        </div>
        {form.paymentPolicy === "DEPOSIT" && (
          <Field label={`Señal requerida (${currency === "EUR" ? "€" : currency})`} hint="Importe bloqueado al reservar.">
            <Input inputMode="decimal" value={form.deposit} onChange={(e) => setForm((f) => ({ ...f, deposit: e.target.value }))} placeholder="15.00" />
          </Field>
        )}
        <div className="mb-4">
          <p className="mb-1.5 text-sm font-medium text-slate-700">Color</p>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                onClick={() => setForm((f) => ({ ...f, color: c }))}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${form.color === c ? "scale-110 border-slate-900" : "border-transparent"}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
