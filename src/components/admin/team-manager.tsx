"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { dateStrInZone, dateStrPlusDays, WEEKDAY_LABELS, WEEKDAYS_MON_FIRST } from "@/lib/time";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Field, Input, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { IconPlus, IconTrash, IconX } from "@/components/icons";

interface StaffMember {
  id: string;
  name: string;
  title: string | null;
  color: string;
  isActive: boolean;
}

interface ScheduleSlot {
  id: string;
  staffId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface TimeOffBlock {
  id: string;
  staffId: string | null;
  startsAt: string;
  endsAt: string;
  reason: string;
  staff: { id: string; name: string } | null;
}

interface SlotDraft {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export function TeamManager({ staff, tz, todayStr }: { staff: StaffMember[]; tz: string; todayStr: string }) {
  const [selectedStaffId, setSelectedStaffId] = useState(staff[0]?.id ?? "");
  const [slots, setSlots] = useState<ScheduleSlot[] | null>(null);
  const [drafts, setDrafts] = useState<SlotDraft[]>([]);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const [staffForm, setStaffForm] = useState({ name: "", title: "" });
  const [addingStaff, setAddingStaff] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);

  const [blocks, setBlocks] = useState<TimeOffBlock[] | null>(null);
  const [blockForm, setBlockForm] = useState({ staffId: "", date: dateStrPlusDays(todayStr, 1), startTime: "09:30", endTime: "13:30", reason: "" });
  const [savingBlock, setSavingBlock] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);

  const selectedStaff = staff.find((s) => s.id === selectedStaffId);

  const loadSchedule = useCallback(async (id: string) => {
    setSlots(null);
    try {
      const data = await api<{ slots: ScheduleSlot[] }>(`/api/admin/schedule?staffId=${id}`);
      setSlots(data.slots);
      setDrafts(data.slots.map((s) => ({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime })));
    } catch {
      setSlots([]);
    }
  }, []);

  const loadBlocks = useCallback(async () => {
    try {
      const data = await api<{ blocks: TimeOffBlock[] }>("/api/admin/time-off");
      setBlocks(data.blocks);
    } catch {
      setBlocks([]);
    }
  }, []);

  useEffect(() => {
    if (selectedStaffId) void loadSchedule(selectedStaffId);
  }, [selectedStaffId, loadSchedule]);

  useEffect(() => {
    void loadBlocks();
  }, [loadBlocks]);

  function addDraft(day: number) {
    setDrafts((d) => [...d, { dayOfWeek: day, startTime: "09:30", endTime: "13:30" }]);
  }

  function updateDraft(day: number, index: number, patch: Partial<SlotDraft>) {
    setDrafts((d) => d.map((slot, i) => ((slot.dayOfWeek === day && i === d.findIndex((x, j) => x.dayOfWeek === day && j >= 0 && countPrior(d, day, j) === index)) ? { ...slot, ...patch } : slot)));
  }

  function removeDraft(day: number, index: number) {
    setDrafts((d) => {
      const indicesForDay = d.map((slot, i) => ({ slot, i })).filter((x) => x.slot.dayOfWeek === day).map((x) => x.i);
      const target = indicesForDay[index];
      if (target === undefined) return d;
      const copy = [...d];
      copy.splice(target, 1);
      return copy;
    });
  }

  function draftsForDay(day: number) {
    return drafts.map((slot, i) => ({ slot, i })).filter((x) => x.slot.dayOfWeek === day);
  }

  async function saveSchedule() {
    if (!selectedStaffId) return;
    setSavingSchedule(true);
    setMessage(null);
    try {
      await api("/api/admin/schedule", {
        method: "PUT",
        body: JSON.stringify({
          staffId: selectedStaffId,
          slots: drafts.map((d) => ({ dayOfWeek: d.dayOfWeek, startTime: d.startTime, endTime: d.endTime })),
        }),
      });
      await loadSchedule(selectedStaffId);
      setMessage({ tone: "success", text: "Horario guardado." });
    } catch (e) {
      setMessage({ tone: "error", text: e instanceof Error ? e.message : "No se pudo guardar el horario." });
    } finally {
      setSavingSchedule(false);
    }
  }

  async function addStaff() {
    setSavingStaff(true);
    try {
      await api("/api/admin/staff", { method: "POST", body: JSON.stringify(staffForm) });
      setAddingStaff(false);
      setStaffForm({ name: "", title: "" });
      window.location.reload();
    } catch (e) {
      setMessage({ tone: "error", text: e instanceof Error ? e.message : "No se pudo crear el profesional." });
    } finally {
      setSavingStaff(false);
    }
  }

  async function toggleStaff(s: StaffMember) {
    try {
      await api(`/api/admin/staff/${s.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: s.name, title: s.title ?? "", color: s.color, isActive: !s.isActive }),
      });
      window.location.reload();
    } catch (e) {
      setMessage({ tone: "error", text: e instanceof Error ? e.message : "No se pudo actualizar el profesional." });
    }
  }

  async function addBlock() {
    setSavingBlock(true);
    setBlockError(null);
    try {
      await api("/api/admin/time-off", {
        method: "POST",
        body: JSON.stringify({
          staffId: blockForm.staffId || null,
          date: blockForm.date,
          startTime: blockForm.startTime,
          endTime: blockForm.endTime,
          reason: blockForm.reason,
        }),
      });
      setBlockForm((f) => ({ ...f, reason: "" }));
      await loadBlocks();
    } catch (e) {
      setBlockError(e instanceof Error ? e.message : "No se pudo crear el bloqueo.");
    } finally {
      setSavingBlock(false);
    }
  }

  async function deleteBlock(id: string) {
    try {
      await api(`/api/admin/time-off/${id}`, { method: "DELETE" });
      await loadBlocks();
    } catch (e) {
      setMessage({ tone: "error", text: e instanceof Error ? e.message : "No se pudo eliminar el bloqueo." });
    }
  }

  const fmtBlock = (b: TimeOffBlock) => {
    const start = new Date(b.startsAt);
    const end = new Date(b.endsAt);
    const sameDay = start.toISOString().slice(0, 10) === end.toISOString().slice(0, 10);
    const dateStr = dateStrInZone(start, tz);
    const time = `${start.toLocaleTimeString("es-ES", { timeZone: tz, hour: "2-digit", minute: "2-digit" })}–${end.toLocaleTimeString("es-ES", { timeZone: tz, hour: "2-digit", minute: "2-digit" })}`;
    return { dateStr, time, sameDay };
  };

  return (
    <div className="space-y-10">
      {message && <Alert tone={message.tone === "success" ? "success" : "error"}>{message.text}</Alert>}

      {/* Team */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Equipo</h2>
          <Button size="sm" onClick={() => setAddingStaff(true)}>
            <IconPlus className="h-4 w-4" /> Añadir profesional
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((s) => (
            <div key={s.id} className={`rounded-xl border bg-white p-4 shadow-sm ${s.isActive ? "border-slate-200" : "border-slate-200 opacity-60"}`}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: s.color }}>
                  {s.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{s.name}</p>
                  <p className="truncate text-sm text-slate-500">{s.title ?? "—"}</p>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <Button size="sm" variant="ghost" onClick={() => void toggleStaff(s)}>
                  {s.isActive ? "Desactivar" : "Activar"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly schedule */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Horario semanal</h2>
          <div className="flex items-center gap-3">
            <Select value={selectedStaffId} onChange={(e) => setSelectedStaffId(e.target.value)} className="w-52">
              {staff.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
            <Button onClick={() => void saveSchedule()} loading={savingSchedule} disabled={!selectedStaffId || slots === null}>
              Guardar horario
            </Button>
          </div>
        </div>
        {slots === null && <Skeleton className="h-64" />}
        {slots !== null && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {WEEKDAYS_MON_FIRST.map((day) => {
              const dayDrafts = draftsForDay(day);
              return (
                <div key={day} className="flex flex-col gap-2 border-b border-slate-50 px-4 py-3 last:border-0 sm:flex-row sm:items-center">
                  <p className="w-32 shrink-0 text-sm font-medium capitalize text-slate-700">{WEEKDAY_LABELS[day]}</p>
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {dayDrafts.map(({ slot, i }, index) => (
                      <span key={`${day}-${i}`} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => updateDraft(day, index, { startTime: e.target.value })}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs"
                        />
                        <span className="text-slate-400">–</span>
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => updateDraft(day, index, { endTime: e.target.value })}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs"
                        />
                        <button onClick={() => removeDraft(day, index)} aria-label="Quitar tramo" className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                          <IconX className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                    <button onClick={() => addDraft(day)} className="flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-500 hover:border-teal-500 hover:text-teal-700">
                      <IconPlus className="h-3.5 w-3.5" /> Tramo
                    </button>
                    {dayDrafts.length === 0 && <span className="text-xs text-slate-400">Descanso</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Time off */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Bloqueos y festivos</h2>
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-2">
            {blocks === null && <Skeleton className="h-40" />}
            {blocks?.length === 0 && <EmptyState title="Sin bloqueos próximos" description="Añade vacaciones, festivos o ausencias puntuales." />}
            {blocks?.map((b) => {
              const f = fmtBlock(b);
              return (
                <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className={`mt-1 rounded-md px-2 py-0.5 text-xs font-semibold ${b.staffId ? "bg-violet-50 text-violet-700" : "bg-amber-50 text-amber-700"}`}>
                      {b.staffId ? b.staff?.name ?? "Profesional" : "Todo el negocio"}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        <span className="capitalize">{new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "short", timeZone: tz }).format(new Date(b.startsAt))}</span> · {f.time}
                      </p>
                      <p className="text-xs text-slate-500">{b.reason}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" className="text-rose-600 hover:bg-rose-50" onClick={() => void deleteBlock(b.id)}>
                    <IconTrash className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-3 font-semibold text-slate-900">Nuevo bloqueo</p>
            {blockError && (
              <div className="mb-3">
                <Alert>{blockError}</Alert>
              </div>
            )}
            <Field label="Afecta a">
              <Select value={blockForm.staffId} onChange={(e) => setBlockForm((f) => ({ ...f, staffId: e.target.value }))}>
                <option value="">Todo el negocio</option>
                {staff.filter((s) => s.isActive).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Fecha">
                <Input type="date" value={blockForm.date} onChange={(e) => setBlockForm((f) => ({ ...f, date: e.target.value }))} />
              </Field>
              <Field label="Desde">
                <Input type="time" value={blockForm.startTime} onChange={(e) => setBlockForm((f) => ({ ...f, startTime: e.target.value }))} />
              </Field>
              <Field label="Hasta">
                <Input type="time" value={blockForm.endTime} onChange={(e) => setBlockForm((f) => ({ ...f, endTime: e.target.value }))} />
              </Field>
            </div>
            <Field label="Motivo">
              <Input value={blockForm.reason} onChange={(e) => setBlockForm((f) => ({ ...f, reason: e.target.value }))} placeholder="Vacaciones, formación, festivo..." />
            </Field>
            <Button className="w-full" loading={savingBlock} onClick={() => void addBlock()}>
              Añadir bloqueo
            </Button>
          </div>
        </div>
      </section>

      <Modal
        open={addingStaff}
        onClose={() => setAddingStaff(false)}
        title="Añadir profesional"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddingStaff(false)}>Cancelar</Button>
            <Button loading={savingStaff} onClick={() => void addStaff()}>Crear</Button>
          </>
        }
      >
        <Field label="Nombre">
          <Input value={staffForm.name} onChange={(e) => setStaffForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nombre y apellidos" />
        </Field>
        <Field label="Rol o especialidad">
          <Input value={staffForm.title} onChange={(e) => setStaffForm((f) => ({ ...f, title: e.target.value }))} placeholder="Fisioterapeuta, masajista..." />
        </Field>
        <p className="text-xs text-slate-500">Tras crearlo, configura su horario semanal en la sección de arriba.</p>
      </Modal>
    </div>
  );
}

function countPrior(drafts: SlotDraft[], day: number, upToIndex: number): number {
  let count = 0;
  for (let i = 0; i <= upToIndex; i++) if (drafts[i]!.dayOfWeek === day) count++;
  return count - 1;
}
