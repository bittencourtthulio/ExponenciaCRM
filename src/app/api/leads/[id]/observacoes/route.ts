import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const authUser = getAuthUser(request);
  if (!authUser) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) {
    return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 });
  }

  if (authUser.role === "VENDEDOR" && lead.userId !== authUser.userId) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const observacoes = await prisma.observacao.findMany({
    where: { leadId: id },
    include: { autor: { select: { id: true, name: true } } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(observacoes);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const authUser = getAuthUser(request);
  if (!authUser) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) {
    return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 });
  }

  if (authUser.role === "VENDEDOR" && lead.userId !== authUser.userId) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { texto } = await request.json();
  if (!texto || typeof texto !== "string" || texto.trim() === "") {
    return NextResponse.json({ error: "Texto obrigatório" }, { status: 400 });
  }

  const observacao = await prisma.observacao.create({
    data: { leadId: id, texto: texto.trim(), autorId: authUser.userId },
    include: { autor: { select: { id: true, name: true } } },
  });

  return NextResponse.json(observacao, { status: 201 });
}
