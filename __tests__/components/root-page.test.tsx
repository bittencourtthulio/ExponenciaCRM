/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, waitFor } from "@testing-library/react";
import Home from "@/app/page";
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

describe("Root page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("redirects to /board when authenticated", async () => {
    const pushMock = jest.fn();

    mockUseAuth.mockReturnValue({
      user: { userId: "1", role: "DONO" },
      token: "token",
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: true,
    });

    mockUseRouter.mockReturnValue({ push: pushMock });

    render(<Home />);

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/board");
    });
  });

  test("redirects to /login when not authenticated", async () => {
    const pushMock = jest.fn();

    mockUseAuth.mockReturnValue({
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: false,
    });

    mockUseRouter.mockReturnValue({ push: pushMock });

    render(<Home />);

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/login");
    });
  });
});
