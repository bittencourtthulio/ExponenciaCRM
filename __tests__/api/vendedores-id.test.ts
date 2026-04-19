import { GET, PATCH } from "@/app/api/vendedores/[id]/route";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";

function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}

describe("GET/PATCH /api/vendedores/[id]", () => {
  let donoToken: string;
  let vendedorToken: string;
  let vendedorId: string;

  beforeAll(async () => {
    const dono = await prisma.user.findUnique({
      where: { email: "admin@admin.com.br" },
    });
    if (!dono) throw new Error("Seed admin not found");
    donoToken = signToken({ userId: dono.id, role: dono.role });

    const hashed = await hashPassword("senha123");
    const vendedor = await prisma.user.create({
      data: {
        email: `vendedor-id-test@test.com`,
        password: hashed,
        name: "Vendedor Teste",
        role: "VENDEDOR",
      },
    });
    vendedorId = vendedor.id;
    vendedorToken = signToken({ userId: vendedor.id, role: vendedor.role });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: "vendedor-id-test@test.com" },
    });
  });

  describe("GET", () => {
    test("DONO busca vendedor por id e retorna dados corretos (sem password)", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`, {
        headers: authHeader(donoToken),
      });

      const response = await GET(request, { params: Promise.resolve({ id: vendedorId }) });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.id).toBe(vendedorId);
      expect(body.email).toBe("vendedor-id-test@test.com");
      expect(body.name).toBe("Vendedor Teste");
      expect(body.role).toBe("VENDEDOR");
      expect(body).not.toHaveProperty("password");
    });

    test("GET de id inexistente retorna 404", async () => {
      const fakeId = "cls0000000000000000000000";
      const request = new Request(`http://localhost/api/vendedores/${fakeId}`, {
        headers: authHeader(donoToken),
      });

      const response = await GET(request, { params: Promise.resolve({ id: fakeId }) });

      expect(response.status).toBe(404);
    });

    test("VENDEDOR tentando GET retorna 403", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`, {
        headers: authHeader(vendedorToken),
      });

      const response = await GET(request, { params: Promise.resolve({ id: vendedorId }) });

      expect(response.status).toBe(403);
    });

    test("Sem token retorna 401", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`);

      const response = await GET(request, { params: Promise.resolve({ id: vendedorId }) });

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH", () => {
    test("PATCH com {active: false} desativa vendedor sem deletar do banco", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`, {
        method: "PATCH",
        headers: {
          ...authHeader(donoToken),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ active: false }),
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: vendedorId }) });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.active).toBe(false);
      expect(body.id).toBe(vendedorId);
      expect(body).not.toHaveProperty("password");

      const inDb = await prisma.user.findUnique({ where: { id: vendedorId } });
      expect(inDb).not.toBeNull();
      expect(inDb!.active).toBe(false);
    });

    test("VENDEDOR tentando PATCH retorna 403", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`, {
        method: "PATCH",
        headers: {
          ...authHeader(vendedorToken),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Hacker" }),
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: vendedorId }) });

      expect(response.status).toBe(403);
    });

    test("PATCH de id inexistente retorna 404", async () => {
      const fakeId = "cls0000000000000000000000";
      const request = new Request(`http://localhost/api/vendedores/${fakeId}`, {
        method: "PATCH",
        headers: {
          ...authHeader(donoToken),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Ninguem" }),
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: fakeId }) });

      expect(response.status).toBe(404);
    });

    test("Sem token no PATCH retorna 401", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Ninguem" }),
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: vendedorId }) });

      expect(response.status).toBe(401);
    });

    test("PATCH atualiza nome e email corretamente", async () => {
      const request = new Request(`http://localhost/api/vendedores/${vendedorId}`, {
        method: "PATCH",
        headers: {
          ...authHeader(donoToken),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: "Nome Novo", email: `renamed-${Date.now()}@test.com` }),
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: vendedorId }) });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.name).toBe("Nome Novo");
      expect(body.email).toMatch(/^renamed-\d+@test\.com$/);
    });
  });
});
