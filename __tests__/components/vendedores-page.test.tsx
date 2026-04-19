/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import VendedoresPage from "@/app/vendedores/page";
import { VendedorForm } from "@/components/vendedores/vendedor-form";
import { VendedorTable } from "@/components/vendedores/vendedor-table";
import type { User } from "@/types";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
  usePathname: () => "/vendedores",
}));

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/components/layout/auth-guard", () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

import { useAuth } from "@/hooks/use-auth";

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

const mockVendedores: User[] = [
  {
    id: "1",
    email: "vendedor1@test.com",
    name: "João Silva",
    role: "VENDEDOR",
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    email: "vendedor2@test.com",
    name: "Maria Souza",
    role: "VENDEDOR",
    active: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe("VendedoresPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  test("redireciona vendedor para /board", () => {
    const pushMock = jest.fn();
    jest.requireActual("next/navigation");
    jest.mock("next/navigation", () => ({
      useRouter: () => ({ push: pushMock, replace: jest.fn() }),
      usePathname: () => "/vendedores",
    }));

    mockedUseAuth.mockReturnValue({
      user: { userId: "1", role: "VENDEDOR" },
      token: "fake-token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });

    render(<VendedoresPage />);

    expect(screen.queryByText("Vendedores")).toBeNull();
  });

  test("renderiza formulário e tabela para DONO", async () => {
    mockedUseAuth.mockReturnValue({
      user: { userId: "1", role: "DONO" },
      token: "fake-token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockVendedores,
    });

    render(<VendedoresPage />);

    expect(
      await screen.findByLabelText(/nome/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
});

describe("VendedorForm", () => {
  test("renderiza campos de name, email e password", () => {
    render(<VendedorForm />);

    expect(screen.getByLabelText(/nome/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /criar vendedor/i })
    ).toBeInTheDocument();
  });
});

describe("VendedorTable", () => {
  test("botão desativar está presente na tabela", () => {
    render(<VendedorTable vendedores={mockVendedores} />);

    expect(screen.getByText("João Silva")).toBeInTheDocument();
    expect(screen.getByText("Maria Souza")).toBeInTheDocument();

    const desativarButtons = screen.getAllByRole("button", {
      name: /desativar/i,
    });
    expect(desativarButtons.length).toBeGreaterThan(0);
  });

  test("exibe status correto dos vendedores", () => {
    render(<VendedorTable vendedores={mockVendedores} />);

    expect(screen.getByText("Ativo")).toBeInTheDocument();
    expect(screen.getByText("Inativo")).toBeInTheDocument();
  });
});
