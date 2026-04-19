import { PATCH } from "@/app/api/leads/move/route";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";

function makeRequest(body: object, token?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return new Request("http://localhost/api/leads/move", {
    method: "PATCH",
    headers,
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/leads/move", () => {
  let donoToken: string;
  let vendedorToken: string;
  let vendedor2Token: string;
  let leadId: string;
  let otherLeadId: string;
  let vendedorId: string;
  let vendedor2Id: string;

  beforeAll(async () => {
    const dono = await prisma.user.findUnique({
      where: { email: "admin@admin.com.br" },
    });
    if (!dono) throw new Error("Seed admin not found");
    donoToken = signToken({ userId: dono.id, role: dono.role });

    const hashedPassword = await hashPassword("senha123");

    const vendedor = await prisma.user.create({
      data: {
        email: "vendedor-move@test.com",
        password: hashedPassword,
        name: "Vendedor Move",
        role: "VENDEDOR",
      },
    });
    vendedorId = vendedor.id;
    vendedorToken = signToken({ userId: vendedor.id, role: vendedor.role });

    const vendedor2 = await prisma.user.create({
      data: {
        email: "vendedor2-move@test.com",
        password: hashedPassword,
        name: "Vendedor 2 Move",
        role: "VENDEDOR",
      },
    });
    vendedor2Id = vendedor2.id;
    vendedor2Token = signToken({ userId: vendedor2.id, role: vendedor2.role });

    const lead = await prisma.lead.create({
      data: {
        name: "Lead Teste Move",
        email: "lead-move@test.com",
        stage: "NOVO_LEAD",
        userId: vendedorId,
      },
    });
    leadId = lead.id;

    const otherLead = await prisma.lead.create({
      data: {
        name: "Lead Outro Vendedor",
        email: "lead-other@test.com",
        stage: "NOVO_LEAD",
        userId: vendedor2Id,
      },
    });
    otherLeadId = otherLead.id;
  });

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: {
        email: { in: ["lead-move@test.com", "lead-other@test.com"] },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ["vendedor-move@test.com", "vendedor2-move@test.com"],
        },
      },
    });
  });

  test("PATCH com leadId e targetStage válido atualiza stage e retorna 200", async () => {
    const request = makeRequest(
      { leadId, targetStage: "QUALIFICACAO" },
      donoToken
    );

    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.lead).toBeDefined();
    expect(body.lead.id).toBe(leadId);
    expect(body.lead.stage).toBe("QUALIFICACAO");

    const updated = await prisma.lead.findUnique({ where: { id: leadId } });
    expect(updated?.stage).toBe("QUALIFICACAO");
  });

  test("PATCH com targetStage inválido retorna 400 com erro", async () => {
    const request = makeRequest(
      { leadId, targetStage: "ETAPA_INVALIDA" },
      donoToken
    );

    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBeDefined();
  });

  test("Vendedor tenta mover lead de outro — retorna 403", async () => {
    const request = makeRequest(
      { leadId: otherLeadId, targetStage: "QUALIFICACAO" },
      vendedorToken
    );

    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.error).toBeDefined();
  });

  test("PATCH com leadId inexistente — retorna 404", async () => {
    const request = makeRequest(
      { leadId: "cl_inexistente123456", targetStage: "QUALIFICACAO" },
      donoToken
    );

    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.error).toBeDefined();
  });

  test("PATCH sem autenticação — retorna 401", async () => {
    const request = makeRequest({ leadId, targetStage: "QUALIFICACAO" });

    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBeDefined();
  });

  test("Vendedor pode mover seu próprio lead", async () => {
    const request = makeRequest(
      { leadId, targetStage: "REUNIAO_AGENDADA" },
      vendedorToken
    );

    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.lead.stage).toBe("REUNIAO_AGENDADA");
  });
});
