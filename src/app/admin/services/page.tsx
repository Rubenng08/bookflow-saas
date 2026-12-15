import { ServicesManager } from "@/components/admin/services-manager";
import { getSettings } from "@/server/services/settings.service";

export const dynamic = "force-dynamic";
export const metadata = { title: "Servicios · Panel" };

export default async function AdminServicesPage() {
  const settings = await getSettings();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Servicios</h1>
        <p className="mt-1 text-slate-600">Crea, edita y activa/desactiva servicios. Los cambios nunca alteran reservas pasadas (guardan instantánea).</p>
      </div>
      <ServicesManager currency={settings.currency} />
    </div>
  );
}
