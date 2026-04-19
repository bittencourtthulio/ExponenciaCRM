/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { AuthGuard } from "@/components/layout/auth-guard";

describe("AuthGuard component", () => {
  const originalLocation = window.location;

  beforeAll(() => {
    Object.defineProperty(window, "location", {
      value: { href: "" },
      writable: true,
      configurable: true,
    });
  });

  afterAll(() => {
    Object.defineProperty(window, "location", {
      value: originalLocation,
      writable: true,
      configurable: true,
    });
  });

  beforeEach(() => {
    localStorage.clear();
    window.location.href = "";
  });

  test("redirects to /login when no token in localStorage", () => {
    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(window.location.href).toBe("/login");
    expect(screen.queryByText("Protected Content")).toBeNull();
  });

  test("renders children when token is present in localStorage", async () => {
    localStorage.setItem("crm_token", "valid-token");

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(await screen.findByText("Protected Content")).toBeInTheDocument();
    expect(window.location.href).toBe("");
  });
});
