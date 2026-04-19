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
    return NextResponse.json(
      { error: "Lead não encontrado" },
      { status: 404 }
    );
  }

  if (authUser.role === "VENDEDOR" && lead.userId !== authUser.userId) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  return NextResponse.json(lead);
}

export async function PATCH(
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
    return NextResponse.json(
      { error: "Lead não encontrado" },
      { status: 404 }
    );
  }

  if (authUser.role === "VENDEDOR" && lead.userId !== authUser.userId) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const body = await request.json();
  const { name, company, email, phone, estimatedValue, saasPlan, stage, userId } =
    body;

  const data: Record<string, unknown> = {};
  if (name !== undefined) data.name = name;
  if (company !== undefined) data.company = company;
  if (email !== undefined) data.email = email;
  if (phone !== undefined) data.phone = phone;
  if (estimatedValue !== undefined) data.estimatedValue = estimatedValue;
  if (saasPlan !== undefined) data.saasPlan = saasPlan;
  if (stage !== undefined) data.stage = stage;
  if (userId !== undefined) data.userId = userId;

  const updated = await prisma.lead.update({
    where: { id },
    data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const authUser = getAuthUser(request);
  if (!authUser) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  if (authUser.role === "VENDEDOR") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) {
    return NextResponse.json(
      { error: "Lead não encontrado" },
      { status: 404 }
    );
  }

  await prisma.lead.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
