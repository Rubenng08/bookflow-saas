import Link from "next/link";
import { getAuthUser } from "@/server/auth/session";
import { LogoutButton } from "./logout-button";

/** Public site header (server component, session-aware). */
export async function SiteHeader({ businessName }: { businessName: string }) {
  const user = await getAuthUser();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 font-bold text-white">EV</span>
          <span className="hidden text-lg font-semibold tracking-tight text-slate-900 sm:block">{businessName}</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/#servicios" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:block">
            Servicios
          </Link>
          <Link href="/#como-funciona" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:block">
            Cómo funciona
          </Link>
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                  Panel
                </Link>
              )}
              <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                Mis citas
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                Iniciar sesión
              </Link>
              <Link
                href="/book"
                className="inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
              >
                Reservar cita
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
