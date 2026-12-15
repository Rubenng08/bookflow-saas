import { redirect } from "next/navigation";
import { getAuthUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings.service";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: "Panel de administración" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  // Middleware already guards /admin, this is defense in depth.
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");
  const settings = await getSettings();
  return <AdminShell businessName={settings.name}>{children}</AdminShell>;
}
