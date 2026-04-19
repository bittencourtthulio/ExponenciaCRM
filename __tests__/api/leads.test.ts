import { GET, POST } from "@/app/api/leads/route";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";

function makeRequest(method: string, path: string, options?: { body?: object; token?: string }) {
  const headers: Record<string, string> = {};
  if (options?.token) headers["Authorization"] = `Bearer ${options.token}`;
  if (options?.body) headers["Content-Type"] = "application/json";

  return new Request(`http://localhost${path}`, {
    method,
    headers,
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });
}

describe("GET /api/leads", () => {
  let donoToken: string;
  let vendedorToken: string;
  let vendedorId: string;
  let donoId: string;

  beforeAll(async () => {
    const dono = await prisma.user.findUnique({ where: { email: "admin@admin.com.br" } });
    donoId = dono!.id;
    donoToken = signToken({ userId: donoId, role: "DONO" });

    const hashedPassword = await hashPassword("senha123");
    const vendedor = await prisma.user.create({
      data: { email: "vendedor@test.com", password: hashedPassword, name: "Vendedor Teste", role: "VENDEDOR" },
    });
    vendedorId = vendedor.id;
    vendedorToken = signToken({ userId: vendedorId, role: "VENDEDOR" });

    await prisma.lead.createMany({
      data: [
        { name: "Lead Dono 1", email: "lead.dono1@empresa.com", userId: donoId },
        { name: "Lead Dono 2", email: "lead.dono2@empresa.com", userId: donoId },
        { name: "Lead Vendedor 1", email: "lead.vend1@empresa.com", userId: vendedorId },
      ],
    });
  });

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: { email: { in: ["lead.dono1@empresa.com", "lead.dono2@empresa.com", "lead.vend1@empresa.com"] } },
    });
    await prisma.user.delete({ where: { id: vendedorId } });
  });

  test("returns 401 if not authenticated", async () => {
    const request = makeRequest("GET", "/api/leads");
    const response = await GET(request);
    expect(response.status).toBe(401);
  });

  test("DONO sees all leads", async () => {
    const request = makeRequest("GET", "/api/leads", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(3);
  });

  test("VENDEDOR sees only their own leads", async () => {
    const request = makeRequest("GET", "/api/leads", { token: vendedorToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(1);
    expect(body[0].email).toBe("lead.vend1@empresa.com");
    expect(body[0].userId).toBe(vendedorId);
  });

  test("leads include related user data", async () => {
    const request = makeRequest("GET", "/api/leads", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    const leadWithUser = body.find((l: any) => l.user !== undefined);
    expect(leadWithUser).toBeDefined();
    expect(leadWithUser.user).toHaveProperty("id");
    expect(leadWithUser.user).toHaveProperty("name");
  });
});

describe("POST /api/leads", () => {
  let donoToken: string;
  let donoId: string;
  let createdLeadId: string;

  beforeAll(async () => {
    const dono = await prisma.user.findUnique({ where: { email: "admin@admin.com.br" } });
    donoId = dono!.id;
    donoToken = signToken({ userId: donoId, role: "DONO" });
  });

  afterAll(async () => {
    if (createdLeadId) {
      await prisma.lead.delete({ where: { id: createdLeadId } }).catch(() => {});
    }
  });

  test("returns 401 if not authenticated", async () => {
    const request = makeRequest("POST", "/api/leads", {
      body: { name: "Teste", email: "teste@test.com" },
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  test("returns 400 if name is missing", async () => {
    const request = makeRequest("POST", "/api/leads", {
      token: donoToken,
      body: { email: "semnome@test.com", userId: donoId },
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBeDefined();
  });

  test("returns 400 if email is missing", async () => {
    const request = makeRequest("POST", "/api/leads", {
      token: donoToken,
      body: { name: "Sem Email", userId: donoId },
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBeDefined();
  });

  test("returns 201 with lead created and stage NOVO_LEAD", async () => {
    const request = makeRequest("POST", "/api/leads", {
      token: donoToken,
      body: {
        name: "Lead Válido",
        company: "Empresa Teste",
        email: "lead.valido@empresa.com",
        phone: "11999999999",
        estimatedValue: 5000,
        saasPlan: "Pro",
        userId: donoId,
      },
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.name).toBe("Lead Válido");
    expect(body.email).toBe("lead.valido@empresa.com");
    expect(body.stage).toBe("NOVO_LEAD");
    expect(body.company).toBe("Empresa Teste");
    expect(body.saasPlan).toBe("Pro");
    expect(body.id).toBeDefined();

    createdLeadId = body.id;
  });
});
