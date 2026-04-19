import { POST } from "@/app/api/auth/login/route";
import { prisma } from "@/lib/prisma";

function makeRequest(body: object) {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/login", () => {
  test("returns 200 with token and user for valid admin credentials", async () => {
    const request = makeRequest({
      email: "admin@admin.com.br",
      password: "admin",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.token).toBeDefined();
    expect(typeof body.token).toBe("string");
    expect(body.user).toBeDefined();
    expect(body.user.email).toBe("admin@admin.com.br");
    expect(body.user.role).toBe("DONO");
    expect(body.user.name).toBe("Admin");
    expect(body.user.id).toBeDefined();
    expect(body.user).not.toHaveProperty("password");
  });

  test("returns 401 for non-existent email", async () => {
    const request = makeRequest({
      email: "naoexiste@empresa.com",
      password: "qualquer",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBeDefined();
  });

  test("returns 401 for wrong password", async () => {
    const request = makeRequest({
      email: "admin@admin.com.br",
      password: "senha_errada",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBeDefined();
  });
});
