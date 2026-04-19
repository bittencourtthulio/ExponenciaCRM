/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import DashboardPage from "@/app/dashboard/page";

jest.mock("@/components/layout/auth-guard", () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/hooks/use-metrics", () => ({
  useMetrics: jest.fn(),
}));

import { useAuth } from "@/hooks/use-auth";
import { useMetrics } from "@/hooks/use-metrics";

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedUseMetrics = useMetrics as jest.MockedFunction<typeof useMetrics>;

const mockMetricsData = {
  funnel: {
    NOVO_LEAD: 10,
    QUALIFICACAO: 8,
    REUNIAO_AGENDADA: 5,
    PROPOSTA_ENVIADA: 3,
    NEGOCIACAO: 2,
    FECHADO_GANHO: 1,
    FECHADO_PERDIDO: 1,
  },
  totalValue: 150000,
  conversionRate: 10.0,
  vendedorPerformance: [
    {
      vendedorId: "user-1",
      vendedorName: "João Silva",
      leadsCount: 10,
      totalValue: 150000,
      conversionRate: 10.0,
    },
  ],
  avgTimePerStage: {
    NOVO_LEAD: 2,
    QUALIFICACAO: 3,
    REUNIAO_AGENDADA: 1,
    PROPOSTA_ENVIADA: 5,
    NEGOCIACAO: 7,
    FECHADO_GANHO: 0,
    FECHADO_PERDIDO: 0,
  },
};

describe("DashboardPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: { userId: "user-1", role: "DONO" },
      token: "fake-token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });
    mockedUseMetrics.mockReturnValue({
      data: mockMetricsData,
      isLoading: false,
      error: null,
    } as ReturnType<typeof useMetrics>);
  });

  test("redireciona vendedor para /board", () => {
    mockedUseAuth.mockReturnValue({
      user: { userId: "user-2", role: "VENDEDOR" },
      token: "fake-token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });

    render(<DashboardPage />);

    expect(screen.getByTestId("redirect-board")).toBeInTheDocument();
  });

  test("renderiza dashboard com dados mockados", () => {
    render(<DashboardPage />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getAllByText("Valor Total").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/R\$\s*150\.000/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Taxa de Conversão")).toBeInTheDocument();
    expect(screen.getByText("João Silva")).toBeInTheDocument();
    expect(screen.getByText("Performance por Vendedor")).toBeInTheDocument();
    expect(screen.getByText("Funil de Vendas")).toBeInTheDocument();
  });

  test("exibe estado de carregamento", () => {
    mockedUseMetrics.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as ReturnType<typeof useMetrics>);

    render(<DashboardPage />);

    expect(screen.getByText(/carregando/i)).toBeInTheDocument();
  });

  test("exibe estado de erro", () => {
    mockedUseMetrics.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error("Erro ao carregar métricas"),
    } as ReturnType<typeof useMetrics>);

    render(<DashboardPage />);

    expect(screen.getByText(/erro ao carregar/i)).toBeInTheDocument();
  });
});
