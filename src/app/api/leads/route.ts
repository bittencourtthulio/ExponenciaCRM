import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { ROLES } from "@/constants/roles";

export async function GET(request: Request) {
  const user = getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const where = user.role === ROLES.VENDEDOR ? { userId: user.userId } : {};

  const leads = await prisma.lead.findMany({
    where,
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(leads);
}

export async function POST(request: Request) {
  const user = getAuthUser(request);
  if (!user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await request.json();
  const { name, company, email, phone, estimatedValue, saasPlan, userId } = body;

  if (!name || !email) {
    return NextResponse.json(
      { error: "Nome e email são obrigatórios" },
      { status: 400 }
    );
  }

  const lead = await prisma.lead.create({
    data: {
      name,
      company: company || null,
      email,
      phone: phone || null,
      estimatedValue: estimatedValue ?? 0,
      saasPlan: saasPlan || null,
      userId,
    },
  });

  return NextResponse.json(lead, { status: 201 });
}
