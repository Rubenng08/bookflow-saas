import Link from "next/link";

export function SiteFooter({ businessName }: { businessName: string }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <div>
          <p className="font-semibold text-slate-700">{businessName}</p>
          <p className="mt-0.5">Fisioterapia y bienestar · Reservas online 24/7</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/book" className="font-medium text-teal-700 hover:underline">
            Reservar cita
          </Link>
          <Link href="/login" className="hover:underline">
            Iniciar sesión
          </Link>
          <Link href="/register" className="hover:underline">
            Crear cuenta
          </Link>
        </div>
      </div>
      <div className="border-t border-slate-100 py-3 text-center text-xs text-slate-400">
        Plataforma de reservas BookFlow · Proyecto de portfolio
      </div>
    </footer>
  );
}
