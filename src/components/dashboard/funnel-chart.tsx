"use client";

import { PIPELINE_STAGE_LABELS } from "@/constants/pipeline";

interface FunnelChartProps {
  funnel: Array<{ stage: string; count: number }>;
}

export function FunnelChart({ funnel }: FunnelChartProps) {
  const maxCount = Math.max(...funnel.map((f) => f.count), 1);

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-800">Funil de Vendas</h3>
      <div className="space-y-2">
        {funnel.map(({ stage, count }) => {
          const widthPercent = (count / maxCount) * 100;
          const label =
            PIPELINE_STAGE_LABELS[stage as keyof typeof PIPELINE_STAGE_LABELS] ||
            stage;

          return (
            <div key={stage} className="flex items-center gap-3">
              <span className="w-40 text-sm text-gray-700 shrink-0">
                {label}
              </span>
              <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all"
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-900 w-10 text-right">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
