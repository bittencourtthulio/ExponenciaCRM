import { GET, PATCH, DELETE } from "@/app/api/leads/[id]/route";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";

const SUFFIX = Date.now() + "-" + Math.random().toString(36).slice(2, 8);

function authHeader(userId: string, role: string) {
  return { Authorization: `Bearer ${signToken({ userId, role })}` };
}

function makeGetRequest(id: string, headers: Record<string, string> = {}) {
  return new Request(`http://localhost/api/leads/${id}`, {
    method: "GET",
    headers,
  });
}

function makePatchRequest(
  id: string,
  body: object,
  headers: Record<string, string> = {}
) {
  return new Request(`http://localhost/api/leads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

function makeDeleteRequest(id: string, headers: Record<string, string> = {}) {
  return new Request(`http://localhost/api/leads/${id}`, {
    method: "DELETE",
    headers,
  });
}

describe("GET /api/leads/[id]", () => {
  let donoId: string;
  let vendedorId: string;
  let leadDonoId: string;
  let leadVendedorId: string;

  beforeAll(async () => {
    const donoPassword = await hashPassword("donotest123");
    const dono = await prisma.user.create({
      data: {
        email: `dono-li-${SUFFIX}@test.com`,
        password: donoPassword,
        name: "Dono Test",
        role: "DONO",
      },
    });
    donoId = dono.id;

    const vendedorPassword = await hashPassword("vendedortest123");
    const vendedor = await prisma.user.create({
      data: {
        email: `vendedor-li-${SUFFIX}@test.com`,
        password: vendedorPassword,
        name: "Vendedor Test",
        role: "VENDEDOR",
      },
    });
    vendedorId = vendedor.id;

    const leadDono = await prisma.lead.create({
      data: {
        name: "Lead do Dono",
        email: `lead-dono-${SUFFIX}@test.com`,
        company: "Empresa Dono",
        estimatedValue: 5000,
        stage: "NOVO_LEAD",
        userId: donoId,
      },
    });
    leadDonoId = leadDono.id;

    const leadVendedor = await prisma.lead.create({
      data: {
        name: "Lead do Vendedor",
        email: `lead-vendedor-${SUFFIX}@test.com`,
        company: "Empresa Vendedor",
        estimatedValue: 3000,
        stage: "QUALIFICACAO",
        userId: vendedorId,
      },
    });
    leadVendedorId = leadVendedor.id;
  });

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: { userId: { in: [donoId, vendedorId] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [donoId, vendedorId] } },
    });
    await prisma.$disconnect();
  });

  test("GET por id retorna lead correto para DONO", async () => {
    const request = makeGetRequest(leadDonoId, authHeader(donoId, "DONO"));
    const response = await GET(request, { params: Promise.resolve({ id: leadDonoId }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.id).toBe(leadDonoId);
    expect(body.name).toBe("Lead do Dono");
    expect(body.email).toBe(`lead-dono-${SUFFIX}@test.com`);
    expect(body.userId).toBe(donoId);
  });

  test("DONO can GET any lead (not just own)", async () => {
    const request = makeGetRequest(
      leadVendedorId,
      authHeader(donoId, "DONO")
    );
    const response = await GET(request, { params: Promise.resolve({ id: leadVendedorId }) });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.id).toBe(leadVendedorId);
  });

  test("Vendedor GET own lead returns 200", async () => {
    const request = makeGetRequest(
      leadVendedorId,
      authHeader(vendedorId, "VENDEDOR")
    );
    const response = await GET(request, { params: Promise.resolve({ id: leadVendedorId }) });

    expect(response.status).toBe(200);
  });

  test("Vendedor tenta GET de lead de outro vendedor — retorna 403", async () => {
    const request = makeGetRequest(
      leadDonoId,
      authHeader(vendedorId, "VENDEDOR")
    );
    const response = await GET(request, { params: Promise.resolve({ id: leadDonoId }) });
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.error).toBeDefined();
  });

  test("GET de id inexistente — retorna 404", async () => {
    const fakeId = "clxxxxxxxxxxxxxxx0000001";
    const request = makeGetRequest(fakeId, authHeader(donoId, "DONO"));
    const response = await GET(request, { params: Promise.resolve({ id: fakeId }) });
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error).toBeDefined();
  });

  test("GET sem autenticação — retorna 401", async () => {
    const request = makeGetRequest(leadDonoId);
    const response = await GET(request, { params: Promise.resolve({ id: leadDonoId }) });

    expect(response.status).toBe(401);
  });

  test("PATCH atualiza campos com sucesso, retorna lead atualizado", async () => {
    const request = makePatchRequest(
      leadDonoId,
      {
        name: "Lead Atualizado",
        company: "Nova Empresa",
        stage: "PROPOSTA_ENVIADA",
      },
      authHeader(donoId, "DONO")
    );
    const response = await PATCH(request, { params: Promise.resolve({ id: leadDonoId }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.name).toBe("Lead Atualizado");
    expect(body.company).toBe("Nova Empresa");
    expect(body.stage).toBe("PROPOSTA_ENVIADA");
    expect(body.id).toBe(leadDonoId);
  });

  test("PATCH sem autenticação — retorna 401", async () => {
    const request = makePatchRequest(leadDonoId, { name: "Teste" });
    const response = await PATCH(request, { params: Promise.resolve({ id: leadDonoId }) });

    expect(response.status).toBe(401);
  });

  test("PATCH lead inexistente — retorna 404", async () => {
    const fakeId = "clxxxxxxxxxxxxxxx0000002";
    const request = makePatchRequest(
      fakeId,
      { name: "Teste" },
      authHeader(donoId, "DONO")
    );
    const response = await PATCH(request, { params: Promise.resolve({ id: fakeId }) });

    expect(response.status).toBe(404);
  });

  test("PATCH por VENDEDOR em lead de outro — retorna 403", async () => {
    const request = makePatchRequest(
      leadDonoId,
      { name: "Hackeado" },
      authHeader(vendedorId, "VENDEDOR")
    );
    const response = await PATCH(request, { params: Promise.resolve({ id: leadDonoId }) });

    expect(response.status).toBe(403);
  });

  test("DELETE remove lead (apenas DONO/GESTOR)", async () => {
    const leadToDelete = await prisma.lead.create({
      data: {
        name: "Lead para Deletar",
        email: `lead-delete-${SUFFIX}@test.com`,
        estimatedValue: 1000,
        stage: "NOVO_LEAD",
        userId: donoId,
      },
    });

    const request = makeDeleteRequest(
      leadToDelete.id,
      authHeader(donoId, "DONO")
    );
    const response = await DELETE(request, {
      params: Promise.resolve({ id: leadToDelete.id }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);

    const found = await prisma.lead.findUnique({
      where: { id: leadToDelete.id },
    });
    expect(found).toBeNull();
  });

  test("DELETE sem autenticação — retorna 401", async () => {
    const request = makeDeleteRequest(leadDonoId);
    const response = await DELETE(request, { params: Promise.resolve({ id: leadDonoId }) });

    expect(response.status).toBe(401);
  });

  test("Vendedor tenta DELETE — retorna 403", async () => {
    const request = makeDeleteRequest(
      leadVendedorId,
      authHeader(vendedorId, "VENDEDOR")
    );
    const response = await DELETE(request, { params: Promise.resolve({ id: leadVendedorId }) });

    expect(response.status).toBe(403);
  });

  test("DELETE lead inexistente — retorna 404", async () => {
    const fakeId = "clxxxxxxxxxxxxxxx0000003";
    const request = makeDeleteRequest(fakeId, authHeader(donoId, "DONO"));
    const response = await DELETE(request, { params: Promise.resolve({ id: fakeId }) });

    expect(response.status).toBe(404);
  });

  test("Gestor pode DELETE lead", async () => {
    const gestorPassword = await hashPassword("gestortest123");
    const gestor = await prisma.user.create({
      data: {
        email: `gestor-li-${SUFFIX}@test.com`,
        password: gestorPassword,
        name: "Gestor Test",
        role: "GESTOR",
      },
    });

    const leadGestor = await prisma.lead.create({
      data: {
        name: "Lead do Gestor",
        email: `lead-gestor-${SUFFIX}@test.com`,
        estimatedValue: 8000,
        stage: "REUNIAO_AGENDADA",
        userId: gestor.id,
      },
    });

    const request = makeDeleteRequest(
      leadGestor.id,
      authHeader(gestor.id, "GESTOR")
    );
    const response = await DELETE(request, { params: Promise.resolve({ id: leadGestor.id }) });

    expect(response.status).toBe(200);

    await prisma.user.delete({ where: { id: gestor.id } });
  });
});
