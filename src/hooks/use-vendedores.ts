"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import type { User } from "@/types";

async function fetchVendedores(token: string): Promise<User[]> {
  const res = await fetch("/api/vendedores", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Erro ao buscar vendedores");
  }
  return res.json();
}

async function createVendedorApi(
  token: string,
  data: { name: string; email: string; password: string }
): Promise<User> {
  const res = await fetch("/api/vendedores", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Erro ao criar vendedor");
  }
  return res.json();
}

export function useVendedores() {
  const { token } = useAuth();

  return useQuery<User[]>({
    queryKey: ["vendedores"],
    queryFn: () => {
      if (!token) throw new Error("Não autenticado");
      return fetchVendedores(token);
    },
    enabled: !!token,
  });
}

export function useCreateVendedor() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string }) => {
      if (!token) throw new Error("Não autenticado");
      return createVendedorApi(token, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendedores"] });
    },
  });
}
