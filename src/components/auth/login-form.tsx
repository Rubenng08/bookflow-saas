"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Alert } from "@/components/ui/feedback";

interface LoginResponse {
  user: { id: string; name: string; email: string; role: "CLIENT" | "ADMIN" };
}

/** Only allow relative, same-origin paths — prevents open redirect via ?next= (e.g. "//evil.com"). */
function safeNextPath(next: string | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("://") || next.includes("\\")) return null;
  return next;
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const fallback = data.user.role === "ADMIN" ? "/admin" : "/dashboard";
      router.push(safeNextPath(next) || fallback);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-1">
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <Field label="Correo electrónico">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="tu@correo.com" />
      </Field>
      <Field label="Contraseña">
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          placeholder="Tu contraseña"
        />
      </Field>
      <Button type="submit" loading={loading} className="mt-2 w-full" size="lg">
        Iniciar sesión
      </Button>
      <p className="pt-4 text-center text-sm text-slate-600">
        ¿Todavía no tienes cuenta?{" "}
        <Link href="/register" className="font-medium text-teal-700 hover:underline">
          Créala gratis
        </Link>
      </p>
    </form>
  );
}
