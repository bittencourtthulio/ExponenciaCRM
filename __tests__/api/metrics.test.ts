import { GET } from "@/app/api/metrics/route";
import { prisma } from "@/lib/prisma";
import { signToken, hashPassword } from "@/lib/auth";
import { PIPELINE_STAGES } from "@/constants/pipeline";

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

describe("GET /api/metrics", () => {
  let donoToken: string;
  let donoId: string;
  let vendedorToken: string;
  let vendedorId: string;
  let vendedor2Id: string;

  const testEmails = [
    "metrics.dono@empresa.com",
    "metrics.vendedor@empresa.com",
    "metrics.vendedor2@empresa.com",
  ];
  const testLeadEmails = [
    "mlead.novo1@empresa.com",
    "mlead.novo2@empresa.com",
    "mlead.qual1@empresa.com",
    "mlead.reuniao1@empresa.com",
    "mlead.proposta1@empresa.com",
    "mlead.negociacao1@empresa.com",
    "mlead.ganho1@empresa.com",
    "mlead.ganho2@empresa.com",
    "mlead.perdido1@empresa.com",
    "mlead.vend2.novo@empresa.com",
    "mlead.vend2.ganho@empresa.com",
    "mlead.vend2.perdido@empresa.com",
  ];

  beforeAll(async () => {
    await prisma.lead.deleteMany({
      where: { email: { in: testLeadEmails } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [testEmails[1], testEmails[2]] } },
    });

    const dono = await prisma.user.findUnique({ where: { email: "admin@admin.com.br" } });
    donoId = dono!.id;
    donoToken = signToken({ userId: donoId, role: "DONO" });

    const hashedPassword = await hashPassword("senha123");

    const vendedor = await prisma.user.create({
      data: { email: testEmails[1], password: hashedPassword, name: "Vendedor Metrics", role: "VENDEDOR" },
    });
    vendedorId = vendedor.id;
    vendedorToken = signToken({ userId: vendedorId, role: "VENDEDOR" });

    const vendedor2 = await prisma.user.create({
      data: { email: testEmails[2], password: hashedPassword, name: "Vendedor 2 Metrics", role: "VENDEDOR" },
    });
    vendedor2Id = vendedor2.id;

    await prisma.lead.createMany({
      data: [
        { name: "Lead Novo 1", email: testLeadEmails[0], stage: "NOVO_LEAD", estimatedValue: 1000, userId: donoId },
        { name: "Lead Novo 2", email: testLeadEmails[1], stage: "NOVO_LEAD", estimatedValue: 2000, userId: donoId },
        { name: "Lead Qual", email: testLeadEmails[2], stage: "QUALIFICACAO", estimatedValue: 3000, userId: donoId },
        { name: "Lead Reuniao", email: testLeadEmails[3], stage: "REUNIAO_AGENDADA", estimatedValue: 5000, userId: donoId },
        { name: "Lead Proposta", email: testLeadEmails[4], stage: "PROPOSTA_ENVIADA", estimatedValue: 10000, userId: donoId },
        { name: "Lead Negociacao", email: testLeadEmails[5], stage: "NEGOCIACAO", estimatedValue: 15000, userId: donoId },
        { name: "Lead Ganho 1", email: testLeadEmails[6], stage: "FECHADO_GANHO", estimatedValue: 20000, userId: donoId },
        { name: "Lead Ganho 2", email: testLeadEmails[7], stage: "FECHADO_GANHO", estimatedValue: 25000, userId: donoId },
        { name: "Lead Perdido 1", email: testLeadEmails[8], stage: "FECHADO_PERDIDO", estimatedValue: 5000, userId: donoId },
        { name: "V2 Novo", email: testLeadEmails[9], stage: "NOVO_LEAD", estimatedValue: 4000, userId: vendedor2Id },
        { name: "V2 Ganho", email: testLeadEmails[10], stage: "FECHADO_GANHO", estimatedValue: 8000, userId: vendedor2Id },
        { name: "V2 Perdido", email: testLeadEmails[11], stage: "FECHADO_PERDIDO", estimatedValue: 2000, userId: vendedor2Id },
      ],
    });
  });

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: { email: { in: testLeadEmails } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [testEmails[1], testEmails[2]] } },
    });
  });

  test("DONO gets metrics with all required fields", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toHaveProperty("funnel");
    expect(body).toHaveProperty("totalValue");
    expect(body).toHaveProperty("conversionRate");
    expect(body).toHaveProperty("vendedorPerformance");
    expect(body).toHaveProperty("avgTimePerStage");
    expect(Array.isArray(body.funnel)).toBe(true);
    expect(Array.isArray(body.vendedorPerformance)).toBe(true);
    expect(Array.isArray(body.avgTimePerStage)).toBe(true);
    expect(typeof body.totalValue).toBe("number");
    expect(typeof body.conversionRate).toBe("number");
  });

  test("funnel counts leads correctly per stage", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.funnel.length).toBe(PIPELINE_STAGES.length);

    const funnelStages = body.funnel.map((f: any) => f.stage);
    for (const stage of PIPELINE_STAGES) {
      expect(funnelStages).toContain(stage);
    }

    for (const entry of body.funnel) {
      expect(typeof entry.count).toBe("number");
      expect(entry.count).toBeGreaterThanOrEqual(0);
    }

    const testLeads = await prisma.lead.findMany({
      where: { email: { in: testLeadEmails } },
    });
    const totalTestLeads = testLeads.length;
    const funnelSum = body.funnel.reduce((sum: number, f: any) => sum + f.count, 0);
    expect(funnelSum).toBeGreaterThanOrEqual(totalTestLeads);

    const testNovoLeadCount = testLeads.filter((l) => l.stage === "NOVO_LEAD").length;
    const funnelNovoLead = body.funnel.find((f: any) => f.stage === "NOVO_LEAD");
    expect(funnelNovoLead.count).toBeGreaterThanOrEqual(testNovoLeadCount);
  });

  test("VENDEDOR gets 403 forbidden", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: vendedorToken });
    const response = await GET(request);

    expect(response.status).toBe(403);
  });

  test("totalValue is sum of estimatedValue of active leads (not GANHO/PERDIDO)", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);

    const testActiveLeads = await prisma.lead.findMany({
      where: {
        email: { in: testLeadEmails },
        stage: { notIn: ["FECHADO_GANHO", "FECHADO_PERDIDO"] },
      },
    });
    const testActiveValue = testActiveLeads.reduce(
      (sum, l) => sum + Number(l.estimatedValue),
      0
    );
    expect(body.totalValue).toBeGreaterThanOrEqual(testActiveValue);
  });

  test("conversionRate is ganhos / (ganhos + perdidos)", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);

    const testLeads = await prisma.lead.findMany({
      where: { email: { in: testLeadEmails } },
    });
    const testGanhos = testLeads.filter((l) => l.stage === "FECHADO_GANHO").length;
    const testPerdidos = testLeads.filter((l) => l.stage === "FECHADO_PERDIDO").length;

    expect(testGanhos).toBe(3);
    expect(testPerdidos).toBe(2);

    const ganhosFunnel = body.funnel.find((f: any) => f.stage === "FECHADO_GANHO");
    const perdidosFunnel = body.funnel.find((f: any) => f.stage === "FECHADO_PERDIDO");
    expect(ganhosFunnel.count).toBeGreaterThanOrEqual(testGanhos);
    expect(perdidosFunnel.count).toBeGreaterThanOrEqual(testPerdidos);

    const expectedRate = ganhosFunnel.count / (ganhosFunnel.count + perdidosFunnel.count);
    expect(body.conversionRate).toBeCloseTo(expectedRate, 5);
  });

  test("avgTimePerStage has entries for all pipeline stages", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.avgTimePerStage.length).toBe(PIPELINE_STAGES.length);

    for (const entry of body.avgTimePerStage) {
      expect(PIPELINE_STAGES).toContain(entry.stage);
      expect(typeof entry.avgDays).toBe("number");
      expect(entry.avgDays).toBeGreaterThanOrEqual(0);
    }
  });

  test("vendedorPerformance has entries for vendedores with leads", async () => {
    const request = makeRequest("GET", "/api/metrics", { token: donoToken });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(body.vendedorPerformance)).toBe(true);
    expect(body.vendedorPerformance.length).toBeGreaterThanOrEqual(1);

    for (const vp of body.vendedorPerformance) {
      expect(vp).toHaveProperty("vendedorId");
      expect(vp).toHaveProperty("vendedorName");
      expect(vp).toHaveProperty("leadsCount");
      expect(vp).toHaveProperty("totalValue");
      expect(vp).toHaveProperty("conversionRate");
      expect(typeof vp.leadsCount).toBe("number");
      expect(typeof vp.totalValue).toBe("number");
      expect(typeof vp.conversionRate).toBe("number");
    }
  });

  test("returns 401 if not authenticated", async () => {
    const request = makeRequest("GET", "/api/metrics");
    const response = await GET(request);
    expect(response.status).toBe(401);
  });
});
