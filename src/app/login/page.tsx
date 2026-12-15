import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 font-bold text-white">EV</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Bienvenida de nuevo</h1>
          <p className="mt-1 text-slate-600">Accede para gestionar tus citas</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
              <LoginForm next={params.next} />
            </Suspense>
          </CardContent>
        </Card>
        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
          <p className="font-semibold">Cuenta de prueba (seed)</p>
          <p className="mt-1">
            Cliente: <code className="rounded bg-white px-1.5 py-0.5">laura@cliente.test</code> · Admin:{" "}
            <code className="rounded bg-white px-1.5 py-0.5">admin@vitalis.test</code> · Contraseñas:{" "}
            <code className="rounded bg-white px-1.5 py-0.5">Cliente#2026</code> / <code className="rounded bg-white px-1.5 py-0.5">Admin#2026</code>
          </p>
        </div>
      </div>
    </div>
  );
}
