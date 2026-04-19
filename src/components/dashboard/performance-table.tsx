"use client";

interface PerformanceRow {
  vendedorId: string;
  vendedorName: string;
  leadsCount: number;
  totalValue: number;
  conversionRate: number;
}

interface PerformanceTableProps {
  performance: PerformanceRow[];
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatPercent(value: number): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + "%";
}

export function PerformanceTable({ performance }: PerformanceTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Vendedor
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Leads
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Valor Total
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
              Taxa de Conversão
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {performance.map((row) => (
            <tr key={row.vendedorId}>
              <td className="px-4 py-3 text-sm text-gray-900">
                {row.vendedorName}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {row.leadsCount}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {formatCurrency(row.totalValue)}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {formatPercent(row.conversionRate)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
