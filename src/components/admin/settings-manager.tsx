"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { fmtDateTime } from "@/lib/time";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Field, Input } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconBell, IconRefresh } from "@/components/icons";

interface Settings {
  name: string;
  timezone: string;
  currency: string;
  slotStepMinutes: number;
  minBookingNoticeMinutes: number;
  cancellationNoticeMinutes: number;
  reminderHoursBefore: number;
  autoConfirmBookings: boolean;
}

interface Runtime {
  paymentsMode: string;
  notificationsMode: string;
  appUrl: string;
  stripeConfigured: boolean;
  resendConfigured: boolean;
}

interface NotificationRow {
  id: string;
  type: string;
  status: string;
  toEmail: string;
  subject: string;
  sentAt: string | null;
  attempts: number;
  booking: { reference: string } | null;
}

export function SettingsManager({ tz, initialSettings, runtime }: { tz: string; initialSettings: Settings; runtime: Runtime }) {
  const [form, setForm] = useState({
    name: initialSettings.name,
    slotStepMinutes: String(initialSettings.slotStepMinutes),
    minBookingNoticeMinutes: String(initialSettings.minBookingNoticeMinutes),
    cancellationNoticeMinutes: String(initialSettings.cancellationNoticeMinutes),
    reminderHoursBefore: String(initialSettings.reminderHoursBefore),
    autoConfirmBookings: initialSettings.autoConfirmBookings,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const [notifications, setNotifications] = useState<NotificationRow[] | null>(null);
  const [runningJobs, setRunningJobs] = useState(false);
  const [jobsResult, setJobsResult] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await api<{ notifications: NotificationRow[] }>("/api/admin/notifications");
      setNotifications(data.notifications);
    } catch {
      setNotifications([]);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      await api("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name,
          slotStepMinutes: Number(form.slotStepMinutes),
          minBookingNoticeMinutes: Number(form.minBookingNoticeMinutes),
          cancellationNoticeMinutes: Number(form.cancellationNoticeMinutes),
          reminderHoursBefore: Number(form.reminderHoursBefore),
          autoConfirmBookings: form.autoConfirmBookings,
        }),
      });
      setMessage({ tone: "success", text: "Ajustes guardados." });
    } catch (e) {
      setMessage({ tone: "error", text: e instanceof Error ? e.message : "No se pudieron guardar los ajustes." });
    } finally {
      setSaving(false);
    }
  }

  async function runJobs() {
    setRunningJobs(true);
    setJobsResult(null);
    try {
      const data = await api<{ remindersQueued: number; sent: number; failed: number }>("/api/jobs/run", { method: "POST" });
      setJobsResult(`Recordatorios enviados: ${data.remindersQueued}. Reintentos procesados: ${data.sent + data.failed}.`);
      await loadNotifications();
    } catch (e) {
      setJobsResult(e instanceof Error ? e.message : "No se pudieron ejecutar las tareas.");
    } finally {
      setRunningJobs(false);
    }
  }

  return (
    <div className="space-y-8">
      {message && <Alert tone={message.tone === "success" ? "success" : "error"}>{message.text}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Negocio y reservas</CardTitle>
            <CardDescription>Reglas que aplican a todas las reservas online.</CardDescription>
          </CardHeader>
          <CardContent>
            <Field label="Nombre del negocio">
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Paso de huecos (min)" hint="Granularidad de la agenda.">
                <Input type="number" min={5} max={60} step={5} value={form.slotStepMinutes} onChange={(e) => setForm((f) => ({ ...f, slotStepMinutes: e.target.value }))} />
              </Field>
              <Field label="Antelación mínima (min)" hint="Margen para reservar por internet.">
                <Input type="number" min={0} max={1440} step={30} value={form.minBookingNoticeMinutes} onChange={(e) => setForm((f) => ({ ...f, minBookingNoticeMinutes: e.target.value }))} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cancelación con antelación (min)" hint="Plazo para cancelar/reprogramar.">
                <Input type="number" min={0} max={20160} step={60} value={form.cancellationNoticeMinutes} onChange={(e) => setForm((f) => ({ ...f, cancellationNoticeMinutes: e.target.value }))} />
              </Field>
              <Field label="Recordatorio (horas antes)" hint="Ventana del worker de recordatorios.">
                <Input type="number" min={1} max={168} value={form.reminderHoursBefore} onChange={(e) => setForm((f) => ({ ...f, reminderHoursBefore: e.target.value }))} />
              </Field>
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <input
                type="checkbox"
                checked={form.autoConfirmBookings}
                onChange={(e) => setForm((f) => ({ ...f, autoConfirmBookings: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
              <span>
                <span className="font-medium text-slate-800">Confirmación automática</span>
                <span className="block text-xs text-slate-500">Confirma reservas sin señal en cuanto se crean o se paga.</span>
              </span>
            </label>
            <Button className="mt-4" loading={saving} onClick={() => void save()}>
              Guardar ajustes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integraciones (variables de entorno)</CardTitle>
            <CardDescription>Se configuran en el despliegue, no desde la interfaz.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Zona horaria" value={`${tz} (fija)`} />
            <Row
              label="Pagos"
              value={
                runtime.paymentsMode === "test"
                  ? "Modo test (checkout simulado)"
                  : runtime.paymentsMode === "stripe"
                    ? `Stripe${runtime.stripeConfigured ? " (clave configurada)" : " (falta STRIPE_SECRET_KEY)"}`
                    : "Desactivado"
              }
            />
            <Row
              label="Notificaciones"
              value={
                runtime.notificationsMode === "test"
                  ? "Modo test (solo registro, sin correos reales)"
                  : `Resend${runtime.resendConfigured ? " (API key configurada)" : " (falta RESEND_API_KEY)"}`
              }
            />
            <Row label="URL pública" value={runtime.appUrl} />
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-900">
              El worker de recordatorios puede programarse por cron (ver <code>vercel.json</code>) o ejecutarse manualmente con el botón de abajo.
              Autenticación: <code>Authorization: Bearer CRON_SECRET</code> sobre <code>/api/jobs/run</code>.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconBell className="h-4 w-4" /> Notificaciones (registro)
          </CardTitle>
          <CardDescription>Últimos correos enviados o simulados por el sistema.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Button size="sm" variant="secondary" loading={runningJobs} onClick={() => void runJobs()}>
              <IconRefresh className="h-3.5 w-3.5" /> Ejecutar recordatorios ahora
            </Button>
            {jobsResult && <p className="text-sm text-slate-600">{jobsResult}</p>}
          </div>
          {notifications === null && <Skeleton className="h-40" />}
          {notifications?.length === 0 && <EmptyState title="Sin notificaciones todavía" />}
          {notifications && notifications.length > 0 && (
            <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-700">{n.subject}</p>
                    <p className="truncate text-xs text-slate-400">
                      {n.toEmail}
                      {n.booking ? ` · ${n.booking.reference}` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className={`text-xs font-semibold ${n.status === "SENT" ? "text-emerald-600" : n.status === "FAILED" ? "text-rose-600" : "text-amber-600"}`}>
                      {n.status === "SENT" ? "Enviado" : n.status === "FAILED" ? "Fallido" : "En cola"}
                    </p>
                    <p className="text-xs text-slate-400">{n.sentAt ? fmtDateTime(new Date(n.sentAt), tz) : `${n.attempts} intentos`}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-2.5">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{value}</span>
    </div>
  );
}
