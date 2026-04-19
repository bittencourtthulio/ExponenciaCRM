"use client";

import { useState } from "react";
import type { User } from "@/types";

interface VendedorTableProps {
  vendedores: User[];
  onRefresh?: () => void;
}

export function VendedorTable({ vendedores, onRefresh }: VendedorTableProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleDeactivate(id: string) {
    setLoadingId(id);

    try {
      const token = localStorage.getItem("crm_token");
      const res = await fetch(`/api/vendedores/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active: false }),
      });

      if (res.ok) {
        onRefresh?.();
      }
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-300">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Nome
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Email
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {vendedores.map((vendedor, index) => (
            <tr
              key={vendedor.id}
              className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
            >
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                {vendedor.name}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                {vendedor.email}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                    vendedor.active
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {vendedor.active ? "Ativo" : "Inativo"}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm">
                {vendedor.active && (
                  <button
                    onClick={() => handleDeactivate(vendedor.id)}
                    disabled={loadingId === vendedor.id}
                    className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loadingId === vendedor.id ? "Desativando..." : "Desativar"}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {vendedores.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">
                Nenhum vendedor encontrado
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
