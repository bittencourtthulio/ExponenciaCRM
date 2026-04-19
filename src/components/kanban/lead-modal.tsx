"use client";

import { useState, type FormEvent, useEffect, useRef } from "react";
import type { Lead } from "@/types";
import { PIPELINE_STAGE_LABELS } from "@/constants/pipeline";
import { useObservacoes, useCreateObservacao } from "@/hooks/use-observacoes";

interface LeadModalProps {
  lead: Lead;
  onClose: () => void;
}

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function LeadModal({ lead, onClose }: LeadModalProps) {
  const [texto, setTexto] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: observacoes, isLoading } = useObservacoes(lead.id);
  const { mutate: createObservacao, isPending } = useCreateObservacao(lead.id);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [observacoes]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    createObservacao(texto, { onSuccess: () => setTexto("") });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="flex h-[90vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{lead.name}</h2>
            {lead.company && (
              <p className="text-sm text-gray-500">{lead.company}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Fechar"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Info */}
        <div className="grid grid-cols-2 gap-4 border-b border-gray-200 px-6 py-4 text-sm">
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Email</span>
            <p className="mt-0.5 text-gray-800">{lead.email}</p>
          </div>
          {lead.phone && (
            <div>
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Telefone</span>
              <p className="mt-0.5 text-gray-800">{lead.phone}</p>
            </div>
          )}
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Valor Estimado</span>
            <p className="mt-0.5 font-semibold text-green-700">{formatBRL(lead.estimatedValue)}</p>
          </div>
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Etapa</span>
            <p className="mt-0.5 text-gray-800">{PIPELINE_STAGE_LABELS[lead.stage]}</p>
          </div>
          {lead.saasPlan && (
            <div>
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Plano SaaS</span>
              <p className="mt-0.5 text-gray-800">{lead.saasPlan}</p>
            </div>
          )}
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Criado em</span>
            <p className="mt-0.5 text-gray-800">{formatDate(lead.createdAt)}</p>
          </div>
        </div>

        {/* Observações */}
        <div className="flex flex-1 flex-col overflow-hidden px-6 py-4">
          <h3 className="mb-3 text-sm font-semibold text-gray-700">
            Observações {observacoes && `(${observacoes.length})`}
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {isLoading && (
              <p className="text-sm text-gray-400">Carregando observações...</p>
            )}
            {observacoes?.length === 0 && (
              <p className="text-sm text-gray-400">Nenhuma observação ainda.</p>
            )}
            {observacoes?.map((obs) => (
              <div key={obs.id} className="rounded-lg bg-gray-50 px-4 py-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-600">{obs.autor.name}</span>
                  <span className="text-xs text-gray-400">{formatDate(obs.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-800 whitespace-pre-wrap">{obs.texto}</p>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="border-t border-gray-200 px-6 py-4">
          <div className="flex gap-2">
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as unknown as FormEvent);
                }
              }}
              placeholder="Adicionar observação... (Enter para enviar, Shift+Enter para nova linha)"
              rows={2}
              className="flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isPending || !texto.trim()}
              className="self-end rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isPending ? "..." : "Enviar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
