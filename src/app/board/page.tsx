"use client";

import { useState, type FormEvent } from "react";
import { AuthGuard } from "@/components/layout/auth-guard";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { useLeads, useCreateLead, useMoveLead } from "@/hooks/use-leads";
import { useVendedores } from "@/hooks/use-vendedores";

export default function BoardPage() {
  return (
    <AuthGuard>
      <BoardContent />
    </AuthGuard>
  );
}

function BoardContent() {
  const { data: leads, isLoading, error } = useLeads();
  const { mutate: moveLead } = useMoveLead();
  const { mutate: createLead, isPending: isCreating } = useCreateLead();
  const { data: vendedores } = useVendedores();

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    estimatedValue: "",
    saasPlan: "",
    userId: "",
  });

  function handleOpenModal() {
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setForm({
      name: "",
      email: "",
      company: "",
      phone: "",
      estimatedValue: "",
      saasPlan: "",
      userId: "",
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    createLead(
      {
        name: form.name,
        email: form.email,
        company: form.company || null,
        phone: form.phone || null,
        estimatedValue: Number(form.estimatedValue),
        saasPlan: form.saasPlan || null,
        userId: form.userId,
      },
      {
        onSuccess: () => {
          handleCloseModal();
        },
      }
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-6 flex flex-shrink-0 items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Pipeline</h1>
        <button
          type="button"
          onClick={handleOpenModal}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Novo Lead
        </button>
      </div>

      {isLoading && (
        <p className="text-gray-500">Carregando leads...</p>
      )}
      {error && (
        <p className="text-red-600">Erro ao carregar leads.</p>
      )}
      {leads && (
        <div className="flex-1 overflow-hidden">
          <KanbanBoard
            leads={leads}
            onMove={(leadId, targetStage) => moveLead({ leadId, targetStage })}
          />
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Novo Lead
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Nome
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                  Empresa
                </label>
                <input
                  id="company"
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Telefone
                </label>
                <input
                  id="phone"
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="estimatedValue" className="block text-sm font-medium text-gray-700">
                  Valor Estimado
                </label>
                <input
                  id="estimatedValue"
                  type="number"
                  required
                  value={form.estimatedValue}
                  onChange={(e) => setForm((prev) => ({ ...prev, estimatedValue: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="saasPlan" className="block text-sm font-medium text-gray-700">
                  Plano SaaS
                </label>
                <input
                  id="saasPlan"
                  type="text"
                  value={form.saasPlan}
                  onChange={(e) => setForm((prev) => ({ ...prev, saasPlan: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
                  Vendedor
                </label>
                <select
                  id="userId"
                  required
                  value={form.userId}
                  onChange={(e) => setForm((prev) => ({ ...prev, userId: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Selecione um vendedor</option>
                  {vendedores?.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreating ? "Criando..." : "Criar Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
