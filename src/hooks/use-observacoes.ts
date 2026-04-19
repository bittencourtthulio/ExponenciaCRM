"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import type { Observacao } from "@/types";

async function fetchObservacoes(token: string, leadId: string): Promise<Observacao[]> {
  const res = await fetch(`/api/leads/${leadId}/observacoes`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Erro ao buscar observações");
  return res.json();
}

async function createObservacaoApi(
  token: string,
  leadId: string,
  texto: string
): Promise<Observacao> {
  const res = await fetch(`/api/leads/${leadId}/observacoes`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ texto }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Erro ao criar observação");
  }
  return res.json();
}

export function useObservacoes(leadId: string | null) {
  const { token } = useAuth();

  return useQuery<Observacao[]>({
    queryKey: ["observacoes", leadId],
    queryFn: () => {
      if (!token || !leadId) throw new Error("Não autenticado");
      return fetchObservacoes(token, leadId);
    },
    enabled: !!token && !!leadId,
  });
}

export function useCreateObservacao(leadId: string) {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (texto: string) => {
      if (!token) throw new Error("Não autenticado");
      return createObservacaoApi(token, leadId, texto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["observacoes", leadId] });
    },
  });
}
