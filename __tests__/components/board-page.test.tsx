/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BoardPage from "@/app/board/page";
import type { Lead } from "@/types";

jest.mock("@/components/layout/auth-guard", () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

jest.mock("@/hooks/use-leads", () => ({
  useLeads: jest.fn(),
  useCreateLead: jest.fn(),
  useMoveLead: jest.fn(),
}));

jest.mock("@/hooks/use-vendedores", () => ({
  useVendedores: jest.fn(),
}));

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(),
}));

import { useLeads, useCreateLead, useMoveLead } from "@/hooks/use-leads";
import { useVendedores } from "@/hooks/use-vendedores";
import { useAuth } from "@/hooks/use-auth";

const mockedUseLeads = useLeads as jest.MockedFunction<typeof useLeads>;
const mockedUseCreateLead = useCreateLead as jest.MockedFunction<typeof useCreateLead>;
const mockedUseMoveLead = useMoveLead as jest.MockedFunction<typeof useMoveLead>;
const mockedUseVendedores = useVendedores as jest.MockedFunction<typeof useVendedores>;
const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

const mockLeads: Lead[] = [
  {
    id: "lead-1",
    name: "Maria Silva",
    company: "Tech Corp",
    email: "maria@techcorp.com",
    phone: "(11) 99999-0000",
    estimatedValue: 15000,
    saasPlan: "Enterprise",
    stage: "NOVO_LEAD",
    userId: "user-1",
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-02"),
  },
];

function setupMocks() {
  mockedUseAuth.mockReturnValue({
    user: { userId: "user-1", role: "DONO" },
    token: "fake-token",
    login: jest.fn(),
    logout: jest.fn(),
    isAuthenticated: true,
  });

  mockedUseLeads.mockReturnValue({
    data: mockLeads,
    isLoading: false,
    error: null,
  } as ReturnType<typeof useLeads>);

  mockedUseCreateLead.mockReturnValue({
    mutate: jest.fn(),
    isPending: false,
  } as ReturnType<typeof useCreateLead>);

  mockedUseMoveLead.mockReturnValue({
    mutate: jest.fn(),
    isPending: false,
  } as ReturnType<typeof useMoveLead>);

  mockedUseVendedores.mockReturnValue({
    data: [
      {
        id: "user-1",
        email: "vendedor@test.com",
        name: "João Silva",
        role: "VENDEDOR",
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    isLoading: false,
    error: null,
  } as ReturnType<typeof useVendedores>);
}

describe("BoardPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMocks();
  });

  test("renderiza o board com leads", () => {
    render(<BoardPage />);

    expect(screen.getByRole("button", { name: /novo lead/i })).toBeInTheDocument();
    expect(screen.getByText("Maria Silva")).toBeInTheDocument();
  });

  test('botão "Novo Lead" está presente', () => {
    render(<BoardPage />);

    const novoLeadBtn = screen.getByRole("button", { name: /novo lead/i });
    expect(novoLeadBtn).toBeInTheDocument();
  });

  test("formulário de criação aparece ao clicar em Novo Lead", async () => {
    render(<BoardPage />);

    const novoLeadBtn = screen.getByRole("button", { name: /novo lead/i });
    fireEvent.click(novoLeadBtn);

    await waitFor(() => {
      expect(screen.getByLabelText(/nome/i)).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/empresa/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/telefone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/valor estimado/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/plano saas/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/vendedor/i)).toBeInTheDocument();
  });
});
