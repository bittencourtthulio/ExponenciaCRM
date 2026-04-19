/**
 * @jest-environment jsdom
 */

import { renderHook, act } from "@testing-library/react";
import { useAuth } from "@/hooks/use-auth";

describe("useAuth hook", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("returns user when token and user are in localStorage", () => {
    const user = { userId: "user-123", role: "DONO" as const };
    localStorage.setItem("crm_token", "valid-token");
    localStorage.setItem("crm_user", JSON.stringify(user));

    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toEqual(user);
    expect(result.current.token).toBe("valid-token");
    expect(result.current.isAuthenticated).toBe(true);
  });

  test("returns null when localStorage is empty", () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  test("login saves token and user to localStorage", () => {
    const { result } = renderHook(() => useAuth());

    const user = { userId: "user-456", role: "VENDEDOR" as const };

    act(() => {
      result.current.login("new-token", user);
    });

    expect(localStorage.getItem("crm_token")).toBe("new-token");
    expect(localStorage.getItem("crm_user")).toBe(JSON.stringify(user));
    expect(result.current.user).toEqual(user);
    expect(result.current.token).toBe("new-token");
    expect(result.current.isAuthenticated).toBe(true);
  });

  test("logout removes token and user from localStorage", () => {
    const user = { userId: "user-123", role: "DONO" as const };
    localStorage.setItem("crm_token", "valid-token");
    localStorage.setItem("crm_user", JSON.stringify(user));

    const { result } = renderHook(() => useAuth());

    act(() => {
      result.current.logout();
    });

    expect(localStorage.getItem("crm_token")).toBeNull();
    expect(localStorage.getItem("crm_user")).toBeNull();
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
