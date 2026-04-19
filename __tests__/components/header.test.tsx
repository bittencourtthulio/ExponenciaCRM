/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "@/components/layout/header";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

jest.mock("@/hooks/use-auth", () => ({
  useAuth: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

const mockUseAuth = useAuth as jest.Mock;
const mockUseRouter = useRouter as jest.Mock;

describe("Header", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test("logout removes token and redirects to /login", () => {
    localStorage.setItem("crm_token", "fake-token");

    const logoutFn = jest.fn(() => {
      localStorage.removeItem("crm_token");
      localStorage.removeItem("crm_user");
    });

    const pushMock = jest.fn();

    mockUseAuth.mockReturnValue({
      user: { userId: "1", role: "DONO" },
      token: "fake-token",
      login: jest.fn(),
      logout: logoutFn,
      isAuthenticated: true,
    });

    mockUseRouter.mockReturnValue({ push: pushMock });

    render(<Header />);

    fireEvent.click(screen.getByRole("button", { name: /sair/i }));

    expect(localStorage.getItem("crm_token")).toBeNull();
    expect(pushMock).toHaveBeenCalledWith("/login");
  });
});
