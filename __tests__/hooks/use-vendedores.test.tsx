/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { type ReactNode } from "react";
import * as useAuthModule from "@/hooks/use-auth";
import { useVendedores } from "@/hooks/use-vendedores";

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

const mockVendedores = [
  {
    id: "vendedor-1",
    name: "Carlos Silva",
    email: "carlos@example.com",
    role: "VENDEDOR",
    active: true,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "vendedor-2",
    name: "Ana Souza",
    email: "ana@example.com",
    role: "VENDEDOR",
    active: true,
    createdAt: "2025-01-02T00:00:00.000Z",
    updatedAt: "2025-01-02T00:00:00.000Z",
  },
];

describe("useVendedores", () => {
  let spy: jest.SpyInstance;

  beforeEach(() => {
    spy = jest.spyOn(useAuthModule, "useAuth").mockReturnValue(defaultAuth);
  });

  afterEach(() => {
    spy.mockRestore();
  });

  it("faz GET /api/vendedores e retorna lista de vendedores", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockVendedores,
    });

    const { result } = renderHook(() => useVendedores(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(global.fetch).toHaveBeenCalledWith("/api/vendedores", {
      headers: {
        Authorization: "Bearer fake-jwt-token",
        "Content-Type": "application/json",
      },
    });

    expect(result.current.data).toEqual(mockVendedores);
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

    const { result } = renderHook(() => useVendedores(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.fetchStatus).toBe("idle"));

    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });
});
