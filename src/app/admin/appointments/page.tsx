import { prisma } from "@/lib/db";
import { AppointmentsManager } from "@/components/admin/appointments-manager";
import { getSettings } from "@/server/services/settings.service";

export const dynamic = "force-dynamic";
export const metadata = { title: "Citas · Panel" };

export default async function AdminAppointmentsPage() {
  const settings = await getSettings();
  const [staff, services] = await Promise.all([
    prisma.staff.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { createdAt: "asc" } }),
    prisma.service.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Citas</h1>
        <p className="mt-1 text-slate-600">Filtra por fecha, estado, profesional, servicio o cliente. Cambia estados y gestiona pagos.</p>
      </div>
      <AppointmentsManager staff={staff} services={services} tz={settings.timezone} currency={settings.currency} />
    </div>
  );
}
