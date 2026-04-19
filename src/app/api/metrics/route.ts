import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { PIPELINE_STAGES } from "@/constants/pipeline";

export async function GET(request: Request) {
  const user = getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  if (user.role === "VENDEDOR") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const leads = await prisma.lead.findMany({
    include: { user: { select: { id: true, name: true } } },
  });

  const funnel = Object.fromEntries(
    PIPELINE_STAGES.map((stage) => [
      stage,
      leads.filter((l) => l.stage === stage).length,
    ])
  ) as Record<string, number>;

  const activeLeads = leads.filter(
    (l) => l.stage !== "FECHADO_GANHO" && l.stage !== "FECHADO_PERDIDO"
  );
  const totalValue = activeLeads.reduce(
    (sum, l) => sum + Number(l.estimatedValue),
    0
  );

  const ganhados = leads.filter((l) => l.stage === "FECHADO_GANHO").length;
  const perdidos = leads.filter((l) => l.stage === "FECHADO_PERDIDO").length;
  const conversionRate =
    ganhados + perdidos > 0 ? ganhados / (ganhados + perdidos) : 0;

  const vendedorMap = new Map<
    string,
    { vendedorName: string; leadsCount: number; totalValue: number; ganhos: number; perdidos: number }
  >();

  for (const lead of leads) {
    const existing = vendedorMap.get(lead.userId);
    if (existing) {
      existing.leadsCount += 1;
      existing.totalValue += Number(lead.estimatedValue);
      if (lead.stage === "FECHADO_GANHO") existing.ganhos += 1;
      if (lead.stage === "FECHADO_PERDIDO") existing.perdidos += 1;
    } else {
      vendedorMap.set(lead.userId, {
        vendedorName: lead.user.name,
        leadsCount: 1,
        totalValue: Number(lead.estimatedValue),
        ganhos: lead.stage === "FECHADO_GANHO" ? 1 : 0,
        perdidos: lead.stage === "FECHADO_PERDIDO" ? 1 : 0,
      });
    }
  }

  const vendedorPerformance = Array.from(vendedorMap.entries()).map(
    ([vendedorId, data]) => ({
      vendedorId,
      vendedorName: data.vendedorName,
      leadsCount: data.leadsCount,
      totalValue: data.totalValue,
      conversionRate:
        data.ganhos + data.perdidos > 0
          ? data.ganhos / (data.ganhos + data.perdidos)
          : 0,
    })
  );

  const avgTimePerStage = PIPELINE_STAGES.map((stage) => {
    const stageLeads = leads.filter((l) => l.stage === stage);
    if (stageLeads.length === 0) {
      return { stage, avgDays: 0 };
    }
    const totalDays = stageLeads.reduce((sum, l) => {
      const diffMs = l.updatedAt.getTime() - l.createdAt.getTime();
      return sum + diffMs / (1000 * 60 * 60 * 24);
    }, 0);
    return { stage, avgDays: totalDays / stageLeads.length };
  });

  return NextResponse.json({
    funnel,
    totalValue,
    conversionRate,
    vendedorPerformance,
    avgTimePerStage,
  });
}
