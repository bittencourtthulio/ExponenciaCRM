import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { PIPELINE_STAGES } from "@/constants/pipeline";

export async function PATCH(request: Request) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Não autenticado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { leadId, targetStage } = body;

    if (!leadId || !targetStage) {
      return NextResponse.json(
        { error: "leadId e targetStage são obrigatórios" },
        { status: 400 }
      );
    }

    if (!PIPELINE_STAGES.includes(targetStage)) {
      return NextResponse.json(
        { error: `Stage inválido. Valores aceitos: ${PIPELINE_STAGES.join(", ")}` },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.findUnique({ where: { id: leadId } });

    if (!lead) {
      return NextResponse.json(
        { error: "Lead não encontrado" },
        { status: 404 }
      );
    }

    if (authUser.role === "VENDEDOR" && lead.userId !== authUser.userId) {
      return NextResponse.json(
        { error: "Acesso negado" },
        { status: 403 }
      );
    }

    const updated = await prisma.lead.update({
      where: { id: leadId },
      data: { stage: targetStage },
    });

    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
