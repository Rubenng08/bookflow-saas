"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      loading={loading}
      onClick={async () => {
        setLoading(true);
        try {
          await api("/api/auth/logout", { method: "POST" });
          router.push("/");
          router.refresh();
        } finally {
          setLoading(false);
        }
      }}
    >
      Salir
    </Button>
  );
}
