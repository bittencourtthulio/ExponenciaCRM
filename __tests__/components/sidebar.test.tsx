/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Sidebar } from "@/components/layout/sidebar";
import { useAuth } from "@/hooks/use-auth";

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  usePathname: () => "/board",
}));

jest.mock("next/link", () => {
  return function MockLink({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  };
});

const mockUseAuth = useAuth as jest.Mock;

describe("Sidebar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("DONO sees Board, Dashboard, and Vendedores links", () => {
    mockUseAuth.mockReturnValue({
      user: { userId: "1", role: "DONO" },
      token: "token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });

    render(<Sidebar />);

    expect(
      screen.getByRole("link", { name: /^board$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /dashboard/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /vendedores/i })
    ).toBeInTheDocument();
  });

  test("VENDEDOR sees only Board link", () => {
    mockUseAuth.mockReturnValue({
      user: { userId: "2", role: "VENDEDOR" },
      token: "token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });

    render(<Sidebar />);

    expect(
      screen.getByRole("link", { name: /^board$/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /dashboard/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /vendedores/i })
    ).not.toBeInTheDocument();
  });
});
