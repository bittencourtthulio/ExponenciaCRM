/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { type ReactNode } from "react";
import * as useAuthModule from "@/hooks/use-auth";
import { useMetrics } from "@/hooks/use-metrics";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return React.createElement(
      QueryClientProvider,
      { client: queryClient },
      children
    );
  };
}

const defaultAuth = {
  user: { userId: "user-1", role: "DONO" },
  token: "fake-jwt-token",
  login: jest.fn(),
  logout: jest.fn(),
  isAuthenticated: true,
};

const mockMetrics = {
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

describe("useMetrics", () => {
  let spy: jest.SpyInstance;

  beforeEach(() => {
    spy = jest.spyOn(useAuthModule, "useAuth").mockReturnValue(defaultAuth);
  });

  afterEach(() => {
    spy.mockRestore();
  });

  it("faz GET /api/metrics e retorna dados de métricas", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockMetrics,
    });

    const { result } = renderHook(() => useMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(global.fetch).toHaveBeenCalledWith("/api/metrics", {
      headers: {
        Authorization: "Bearer fake-jwt-token",
        "Content-Type": "application/json",
      },
    });

    expect(result.current.data).toEqual(mockMetrics);
  });

  it("não faz fetch quando token está ausente", async () => {
    spy.mockReturnValue({
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: false,
    });

    global.fetch = jest.fn();

    const { result } = renderHook(() => useMetrics(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.fetchStatus).toBe("idle"));

    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });
});
