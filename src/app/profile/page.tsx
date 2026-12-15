import { redirect } from "next/navigation";
import { getAuthUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings.service";
import { SiteHeader } from "@/components/site/site-header";
import { ProfileForm } from "@/components/account/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mi perfil" };

export default async function ProfilePage() {
  const user = await getAuthUser();
  if (!user) redirect("/login?next=/profile");
  const settings = await getSettings();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader businessName={settings.name} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900">Mi perfil</h1>
        <p className="mb-8 text-slate-600">Mantén tus datos al día para recibir confirmaciones y avisos.</p>
        <Card>
          <CardHeader>
            <CardTitle>Datos personales</CardTitle>
            <CardDescription>Estos datos acompañan a tus reservas.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm user={{ name: user.name, email: user.email, phone: user.phone }} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
