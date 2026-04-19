"use client";

interface MetricsCardsProps {
  totalValue: number;
  conversionRate: number;
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatPercent(value: number): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }) + "%";
}

export function MetricsCards({ totalValue, conversionRate }: MetricsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Valor Total</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {formatCurrency(totalValue)}
        </p>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Taxa de Conversão</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {formatPercent(conversionRate)}
        </p>
      </div>
    </div>
  );
}
