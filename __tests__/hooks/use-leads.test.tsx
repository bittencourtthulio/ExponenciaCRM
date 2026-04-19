/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { type ReactNode } from "react";
import * as useAuthModule from "@/hooks/use-auth";
import { useLeads, useMoveLead } from "@/hooks/use-leads";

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

const mockLeads = [
  {
    id: "lead-1",
    name: "Empresa Alpha",
    email: "contato@alpha.com",
    company: "Alpha LTDA",
    phone: "11999999999",
    estimatedValue: 5000,
    saasPlan: "Pro",
    stage: "NOVO_LEAD",
    userId: "user-1",
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
  },
];

describe("useLeads", () => {
  let spy: jest.SpyInstance;

  beforeEach(() => {
    spy = jest.spyOn(useAuthModule, "useAuth").mockReturnValue(defaultAuth);
  });

  afterEach(() => {
    spy.mockRestore();
  });

  it("faz GET /api/leads e retorna lista de leads", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockLeads,
    });

    const { result } = renderHook(() => useLeads(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(global.fetch).toHaveBeenCalledWith("/api/leads", {
      headers: {
        Authorization: "Bearer fake-jwt-token",
        "Content-Type": "application/json",
      },
    });

    expect(result.current.data).toEqual(mockLeads);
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

    const { result } = renderHook(() => useLeads(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.fetchStatus).toBe("idle"));

    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });
});

describe("useMoveLead", () => {
  let spy: jest.SpyInstance;

  beforeEach(() => {
    spy = jest.spyOn(useAuthModule, "useAuth").mockReturnValue(defaultAuth);
  });

  afterEach(() => {
    spy.mockRestore();
  });

  it("chama PATCH /api/leads/move com leadId e targetStage", async () => {
    const updatedLead = { ...mockLeads[0], stage: "QUALIFICACAO" };

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ lead: updatedLead }),
    });

    const { result } = renderHook(() => useMoveLead(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ leadId: "lead-1", targetStage: "QUALIFICACAO" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/leads/move",
      expect.objectContaining({
        method: "PATCH",
        headers: {
          Authorization: "Bearer fake-jwt-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ leadId: "lead-1", targetStage: "QUALIFICACAO" }),
      })
    );
  });
});
