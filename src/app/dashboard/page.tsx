import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings.service";
import { SiteHeader } from "@/components/site/site-header";
import { MyBookings } from "@/components/account/my-bookings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mis citas" };

export default async function DashboardPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login?next=/dashboard");
  const settings = await getSettings();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader businessName={settings.name} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Hola de nuevo</p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{user.name}</h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/profile"
              className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Mi perfil
            </Link>
            <Link
              href="/book"
              className="inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
            >
              Reservar cita
            </Link>
          </div>
        </div>
        <MyBookings tz={settings.timezone} currency={settings.currency} />
      </main>
    </div>
  );
}
