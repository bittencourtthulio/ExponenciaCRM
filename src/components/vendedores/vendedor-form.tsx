"use client";

import { useState, type FormEvent } from "react";

interface VendedorFormProps {
  onSuccess?: () => void;
}

export function VendedorForm({ onSuccess }: VendedorFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      setError("Preencha todos os campos");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("crm_token");
      const res = await fetch("/api/vendedores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Erro ao criar vendedor");
        return;
      }

      setName("");
      setEmail("");
      setPassword("");
      onSuccess?.();
    } catch {
      setError("Erro ao criar vendedor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-300 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-900">Novo Vendedor</h2>

      {error && (
        <div className="rounded bg-red-100 p-2 text-sm text-red-700">{error}</div>
      )}

      <div>
        <label htmlFor="vendedor-name" className="block text-sm font-medium text-gray-700">
          Nome
        </label>
        <input
          id="vendedor-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="vendedor-email" className="block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          id="vendedor-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="vendedor-password" className="block text-sm font-medium text-gray-700">
          Senha
        </label>
        <input
          id="vendedor-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Criando..." : "Criar Vendedor"}
      </button>
    </form>
  );
}
