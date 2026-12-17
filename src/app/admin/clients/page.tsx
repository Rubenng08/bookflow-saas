import { ClientsManager } from "@/components/admin/clients-manager";
import { getSettings } from "@/server/services/settings.service";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clientes · Panel" };

export default async function AdminClientsPage() {
  const settings = await getSettings();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Clientes</h1>
        <p className="mt-1 text-slate-600">Fichas con historial, frecuencia de visita, gasto y notas internas.</p>
      </div>
      <ClientsManager tz={settings.timezone} currency={settings.currency} />
    </div>
  );
}
