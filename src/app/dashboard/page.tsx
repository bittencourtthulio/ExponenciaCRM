"use client";

import { useAuth } from "@/hooks/use-auth";
import { useMetrics } from "@/hooks/use-metrics";
import { AuthGuard } from "@/components/layout/auth-guard";
import { PIPELINE_STAGES, PIPELINE_STAGE_LABELS } from "@/constants/pipeline";

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const { data, isLoading, error } = useMetrics();

  if (user?.role === "VENDEDOR") {
    return <div data-testid="redirect-board">Redirecionando...</div>;
  }

  if (isLoading) {
    return <div>Carregando métricas...</div>;
  }

  if (error) {
    return <div>Erro ao carregar métricas</div>;
  }

  if (!data) {
    return null;
  }

  const maxFunnelValue = Math.max(...Object.values(data.funnel), 1);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-gray-500">Valor Total</p>
          <p className="text-2xl font-bold">
            {data.totalValue.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-gray-500">Taxa de Conversão</p>
          <p className="text-2xl font-bold">{data.conversionRate}%</p>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-3">Funil de Vendas</h2>
      <div className="space-y-2 mb-8">
        {PIPELINE_STAGES.map((stage) => {
          const count = data.funnel[stage] ?? 0;
          const widthPercent = (count / maxFunnelValue) * 100;
          return (
            <div key={stage} className="flex items-center gap-2">
              <span className="w-40 text-sm truncate">
                {PIPELINE_STAGE_LABELS[stage]}
              </span>
              <div className="flex-1 bg-gray-200 rounded h-6">
                <div
                  className="bg-blue-500 h-6 rounded"
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
              <span className="text-sm w-8 text-right">{count}</span>
            </div>
          );
        })}
      </div>

      <h2 className="text-lg font-semibold mb-3">Performance por Vendedor</h2>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2">Vendedor</th>
            <th className="text-right p-2">Leads</th>
            <th className="text-right p-2">Valor Total</th>
            <th className="text-right p-2">Conversão</th>
          </tr>
        </thead>
        <tbody>
          {data.vendedorPerformance.map((v) => (
            <tr key={v.vendedorId} className="border-b">
              <td className="p-2">{v.vendedorName}</td>
              <td className="p-2 text-right">{v.leadsCount}</td>
              <td className="p-2 text-right">
                {v.totalValue.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </td>
              <td className="p-2 text-right">{v.conversionRate}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
