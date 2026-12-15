"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Alert } from "@/components/ui/feedback";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api("/api/auth/register", { method: "POST", body: JSON.stringify(form) });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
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
      <Field label="Nombre y apellidos">
        <Input value={form.name} onChange={set("name")} required autoComplete="name" placeholder="María García" />
      </Field>
      <Field label="Correo electrónico">
        <Input type="email" value={form.email} onChange={set("email")} required autoComplete="email" placeholder="tu@correo.com" />
      </Field>
      <Field label="Teléfono (opcional)" hint="Para poder avisarte si hay cambios en tu cita.">
        <Input type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+34 600 000 000" />
      </Field>
      <Field label="Contraseña" hint="Mínimo 8 caracteres.">
        <Input type="password" value={form.password} onChange={set("password")} required minLength={8} autoComplete="new-password" />
      </Field>
      <Button type="submit" loading={loading} className="mt-2 w-full" size="lg">
        Crear cuenta
      </Button>
      <p className="pt-4 text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-teal-700 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
