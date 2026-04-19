import jwt from "jsonwebtoken";
import {
  signToken,
  verifyToken,
  hashPassword,
  comparePassword,
  getAuthUser,
} from "@/lib/auth";

describe("JWT auth helpers", () => {
  const secret = process.env.JWT_SECRET || "dev-secret-change-me";

  describe("signToken + verifyToken", () => {
    test("signToken generates a JWT that verifyToken decodes with correct userId and role", () => {
      const payload = { userId: "user-123", role: "DONO" };
      const token = signToken(payload);
      const decoded = verifyToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded!.userId).toBe("user-123");
      expect(decoded!.role).toBe("DONO");
    });

    test("verifyToken returns null for an invalid token string", () => {
      const result = verifyToken("this.is.not.a.valid.token");
      expect(result).toBeNull();
    });

    test("verifyToken returns null for a token signed with wrong secret", () => {
      const token = jwt.sign(
        { userId: "user-123", role: "VENDEDOR" },
        "wrong-secret"
      );
      const result = verifyToken(token);
      expect(result).toBeNull();
    });

    test("verifyToken returns null for an expired token", async () => {
      const token = jwt.sign(
        { userId: "user-123", role: "GESTOR" },
        secret,
        { expiresIn: "0s" }
      );

      await new Promise((resolve) => setTimeout(resolve, 100));

      const result = verifyToken(token);
      expect(result).toBeNull();
    });
  });

  describe("hashPassword + comparePassword", () => {
    test("comparePassword returns true for the correct password", async () => {
      const hash = await hashPassword("minhaSenha123");
      const result = await comparePassword("minhaSenha123", hash);
      expect(result).toBe(true);
    });

    test("comparePassword returns false for a wrong password", async () => {
      const hash = await hashPassword("minhaSenha123");
      const result = await comparePassword("senhaErrada", hash);
      expect(result).toBe(false);
    });

    test("hashPassword generates different hashes for the same password", async () => {
      const hash1 = await hashPassword("mesmaSenha");
      const hash2 = await hashPassword("mesmaSenha");
      expect(hash1).not.toBe(hash2);
    });
  });

  describe("getAuthUser", () => {
    test("extracts user from valid Authorization Bearer header", () => {
      const token = signToken({ userId: "user-abc", role: "VENDEDOR" });
      const request = new Request("http://localhost/api/test", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const user = getAuthUser(request);
      expect(user).not.toBeNull();
      expect(user!.userId).toBe("user-abc");
      expect(user!.role).toBe("VENDEDOR");
    });

    test("returns null when Authorization header is missing", () => {
      const request = new Request("http://localhost/api/test");
      const user = getAuthUser(request);
      expect(user).toBeNull();
    });

    test("returns null when Authorization header has invalid format", () => {
      const request = new Request("http://localhost/api/test", {
        headers: { Authorization: "Token abc123" },
      });
      const user = getAuthUser(request);
      expect(user).toBeNull();
    });

    test("returns null when token is invalid", () => {
      const request = new Request("http://localhost/api/test", {
        headers: { Authorization: "Bearer invalid.token.here" },
      });
      const user = getAuthUser(request);
      expect(user).toBeNull();
    });
  });
});
