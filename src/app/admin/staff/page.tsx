import { prisma } from "@/lib/db";
import { dateStrInZone } from "@/lib/time";
import { TeamManager } from "@/components/admin/team-manager";
import { getSettings } from "@/server/services/settings.service";

export const dynamic = "force-dynamic";
export const metadata = { title: "Equipo y horario · Panel" };

export default async function AdminStaffPage() {
  const settings = await getSettings();
  const staff = await prisma.staff.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, title: true, color: true, isActive: true } });
  const todayStr = dateStrInZone(new Date(), settings.timezone);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Equipo y horario</h1>
        <p className="mt-1 text-slate-600">Gestiona profesionales, su horario semanal (tramos con descansos) y bloqueos puntuales de agenda.</p>
      </div>
      <TeamManager staff={staff} tz={settings.timezone} todayStr={todayStr} />
    </div>
  );
}
