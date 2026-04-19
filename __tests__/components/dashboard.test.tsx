/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { FunnelChart } from "@/components/dashboard/funnel-chart";
import { MetricsCards } from "@/components/dashboard/metrics-cards";
import { PerformanceTable } from "@/components/dashboard/performance-table";
import { PIPELINE_STAGE_LABELS, PIPELINE_STAGES } from "@/constants/pipeline";
import type { VendedorPerformance } from "@/types";

const funnel = PIPELINE_STAGES.map((stage, i) => ({
  stage,
  count: (i + 1) * 3,
}));

describe("FunnelChart", () => {
  test("renders 7 bars with stage labels", () => {
    render(<FunnelChart funnel={funnel} />);

    PIPELINE_STAGES.forEach((stage) => {
      expect(screen.getByText(PIPELINE_STAGE_LABELS[stage])).toBeInTheDocument();
    });
  });

  test("renders count for each stage", () => {
    render(<FunnelChart funnel={funnel} />);

    funnel.forEach(({ count }) => {
      expect(screen.getByText(String(count))).toBeInTheDocument();
    });
  });
});

describe("MetricsCards", () => {
  test("displays totalValue formatted as BRL currency", () => {
    render(<MetricsCards totalValue={123456.78} conversionRate={42.5} />);

    expect(screen.getByText("R$ 123.456,78")).toBeInTheDocument();
  });

  test("displays conversionRate formatted as percentage", () => {
    render(<MetricsCards totalValue={10000} conversionRate={42.5} />);

    expect(screen.getByText("42,5%")).toBeInTheDocument();
  });
});

describe("PerformanceTable", () => {
  const performance: VendedorPerformance[] = [
    {
      vendedorId: "v1",
      vendedorName: "Ana Costa",
      leadsCount: 12,
      totalValue: 85000,
      conversionRate: 33.33,
    },
    {
      vendedorId: "v2",
      vendedorName: "Carlos Lima",
      leadsCount: 8,
      totalValue: 42000,
      conversionRate: 25,
    },
  ];

  test("renders one row per vendedor with metrics", () => {
    render(<PerformanceTable performance={performance} />);

    expect(screen.getByText("Ana Costa")).toBeInTheDocument();
    expect(screen.getByText("Carlos Lima")).toBeInTheDocument();
  });

  test("renders formatted totalValue per vendedor", () => {
    render(<PerformanceTable performance={performance} />);

    expect(screen.getByText("R$ 85.000,00")).toBeInTheDocument();
    expect(screen.getByText("R$ 42.000,00")).toBeInTheDocument();
  });

  test("renders formatted conversionRate per vendedor", () => {
    render(<PerformanceTable performance={performance} />);

    expect(screen.getByText("33,33%")).toBeInTheDocument();
    expect(screen.getByText("25,00%")).toBeInTheDocument();
  });

  test("renders leadsCount per vendedor", () => {
    render(<PerformanceTable performance={performance} />);

    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
  });
});
