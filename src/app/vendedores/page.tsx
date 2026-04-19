"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { AuthGuard } from "@/components/layout/auth-guard";
import { VendedorForm } from "@/components/vendedores/vendedor-form";
import { VendedorTable } from "@/components/vendedores/vendedor-table";
import type { User } from "@/types";

function VendedoresContent() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [vendedores, setVendedores] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVendedores = useCallback(async () => {
    try {
      const res = await fetch("/api/vendedores", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setVendedores(data);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (user?.role === "VENDEDOR") {
      router.push("/board");
      return;
    }
    fetchVendedores();
  }, [user, router, fetchVendedores]);

  if (user?.role === "VENDEDOR") {
    return null;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      <h1 className="text-2xl font-bold text-gray-900">Vendedores</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <VendedorForm onSuccess={fetchVendedores} />
        </div>
        <div className="lg:col-span-2">
          {loading ? (
            <div className="py-12 text-center text-gray-500">
              Carregando...
            </div>
          ) : (
            <VendedorTable vendedores={vendedores} onRefresh={fetchVendedores} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function VendedoresPage() {
  return (
    <AuthGuard>
      <VendedoresContent />
    </AuthGuard>
  );
}
