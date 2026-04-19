import { GET, POST } from "@/app/api/vendedores/route";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";

function authRequest(url: string, options: RequestInit, token: string) {
  return new Request(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
}

describe("GET /api/vendedores", () => {
  let donoToken: string;
  let vendedorToken: string;
  let vendedorId: string;

  beforeAll(async () => {
    const admin = await prisma.user.findUniqueOrThrow({
      where: { email: "admin@admin.com.br" },
    });
    donoToken = signToken({ userId: admin.id, role: admin.role });

    const hashedPassword = await hashPassword("senha123");
    const vendedor = await prisma.user.create({
      data: {
        email: "vendedor-teste@empresa.com",
        password: hashedPassword,
        name: "Vendedor Teste",
        role: "VENDEDOR",
        active: true,
      },
    });
    vendedorId = vendedor.id;
    vendedorToken = signToken({ userId: vendedor.id, role: vendedor.role });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: ["vendedor-teste@empresa.com", "novo-vendedor@empresa.com"] } },
    });
  });

  test("DONO faz GET e recebe lista de vendedores ativos", async () => {
    const request = authRequest("http://localhost/api/vendedores", { method: "GET" }, donoToken);
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(1);
    expect(body.every((v: Record<string, unknown>) => v.role === "VENDEDOR")).toBe(true);
    expect(body.every((v: Record<string, unknown>) => v.active === true)).toBe(true);
    expect(body.every((v: Record<string, unknown>) => !("password" in v))).toBe(true);
  });

  test("Vendedor faz GET — retorna 403", async () => {
    const request = authRequest("http://localhost/api/vendedores", { method: "GET" }, vendedorToken);
    const response = await GET(request);

    expect(response.status).toBe(403);
  });
});

describe("POST /api/vendedores", () => {
  let donoToken: string;
  let vendedorToken: string;
  let vendedorId: string;

  beforeAll(async () => {
    const admin = await prisma.user.findUniqueOrThrow({
      where: { email: "admin@admin.com.br" },
    });
    donoToken = signToken({ userId: admin.id, role: admin.role });

    const hashedPassword = await hashPassword("senha123");
    const vendedor = await prisma.user.create({
      data: {
        email: "vendedor-post-test@empresa.com",
        password: hashedPassword,
        name: "Vendedor Post Teste",
        role: "VENDEDOR",
        active: true,
      },
    });
    vendedorId = vendedor.id;
    vendedorToken = signToken({ userId: vendedor.id, role: vendedor.role });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            "vendedor-post-test@empresa.com",
            "novo-vendedor@empresa.com",
          ],
        },
      },
    });
  });

  test("POST cria vendedor ativo corretamente — retorna 201", async () => {
    const request = authRequest(
      "http://localhost/api/vendedores",
      {
        method: "POST",
        body: JSON.stringify({
          email: "novo-vendedor@empresa.com",
          password: "senha123",
          name: "Novo Vendedor",
        }),
      },
      donoToken
    );

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.email).toBe("novo-vendedor@empresa.com");
    expect(body.name).toBe("Novo Vendedor");
    expect(body.role).toBe("VENDEDOR");
    expect(body.active).toBe(true);
    expect(body.id).toBeDefined();
    expect(body).not.toHaveProperty("password");
  });

  test("POST sem email — retorna 400", async () => {
    const request = authRequest(
      "http://localhost/api/vendedores",
      {
        method: "POST",
        body: JSON.stringify({
          password: "senha123",
          name: "Sem Email",
        }),
      },
      donoToken
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
  });

  test("Vendedor tenta POST — retorna 403", async () => {
    const request = authRequest(
      "http://localhost/api/vendedores",
      {
        method: "POST",
        body: JSON.stringify({
          email: "outro@empresa.com",
          password: "senha123",
          name: "Outro Vendedor",
        }),
      },
      vendedorToken
    );

    const response = await POST(request);

    expect(response.status).toBe(403);
  });
});
