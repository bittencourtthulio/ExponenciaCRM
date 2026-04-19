"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import type { Lead } from "@/types";

async function fetchLeads(token: string): Promise<Lead[]> {
  const res = await fetch("/api/leads", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Erro ao buscar leads");
  }
  return res.json();
}

async function createLeadApi(
  token: string,
  data: Omit<Lead, "id" | "createdAt" | "updatedAt" | "stage">
): Promise<Lead> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Erro ao criar lead");
  }
  return res.json();
}

async function moveLeadApi(
  token: string,
  data: { leadId: string; targetStage: string }
): Promise<{ lead: Lead }> {
  const res = await fetch("/api/leads/move", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Erro ao mover lead");
  }
  return res.json();
}

async function deleteLeadApi(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/leads/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Erro ao deletar lead");
  }
}

export function useLeads() {
  const { token } = useAuth();

  return useQuery<Lead[]>({
    queryKey: ["leads"],
    queryFn: () => {
      if (!token) throw new Error("Não autenticado");
      return fetchLeads(token);
    },
    enabled: !!token,
  });
}

export function useCreateLead() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<Lead, "id" | "createdAt" | "updatedAt" | "stage">) => {
      if (!token) throw new Error("Não autenticado");
      return createLeadApi(token, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useMoveLead() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { leadId: string; targetStage: string }) => {
      if (!token) throw new Error("Não autenticado");
      return moveLeadApi(token, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useDeleteLead() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      if (!token) throw new Error("Não autenticado");
      return deleteLeadApi(token, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}
