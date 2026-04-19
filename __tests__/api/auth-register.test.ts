import { POST } from "@/app/api/auth/register/route";
import { signToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DONO_TOKEN = signToken({ userId: "test-dono-id", role: "DONO" });
const VENDEDOR_TOKEN = signToken({ userId: "test-vendedor-id", role: "VENDEDOR" });

function makeRequest(body: object, token?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return new Request("http://localhost/api/auth/register", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/register", () => {
  const testEmails: string[] = [];

  afterAll(async () => {
    if (testEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: testEmails } },
      });
    }
  });

  test("DONO autenticado consegue criar vendedor via POST — retorna 201", async () => {
    const email = `register-dono-${Date.now()}@empresa.com`;
    testEmails.push(email);

    const request = makeRequest(
      {
        email,
        password: "senha123",
        name: "Vendedor Teste",
        role: "VENDEDOR",
      },
      DONO_TOKEN
    );

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.user).toBeDefined();
    expect(body.user.email).toBe(email);
    expect(body.user.name).toBe("Vendedor Teste");
    expect(body.user.role).toBe("VENDEDOR");
    expect(body.user.active).toBe(true);
    expect(body.user.id).toBeDefined();
    expect(body.user).not.toHaveProperty("password");
  });

  test("Vendedor autenticado tenta criar usuário — retorna 403", async () => {
    const request = makeRequest(
      {
        email: `blocked-${Date.now()}@empresa.com`,
        password: "senha123",
        name: "Outro Vendedor",
        role: "VENDEDOR",
      },
      VENDEDOR_TOKEN
    );

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.error).toBeDefined();
  });

  test("POST sem email ou senha — retorna 400 com erro de validação", async () => {
    const request = makeRequest(
      { name: "Sem Email", role: "VENDEDOR" },
      DONO_TOKEN
    );

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBeDefined();
  });

  test("POST sem autenticação — retorna 401", async () => {
    const request = makeRequest({
      email: `noauth-${Date.now()}@empresa.com`,
      password: "senha123",
      name: "Sem Auth",
      role: "VENDEDOR",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBeDefined();
  });
});
