import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = getAuthUser(request);
  if (!auth) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  if (auth.role === "VENDEDOR") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const vendedor = await prisma.user.findFirst({
    where: { id, role: "VENDEDOR" },
  });

  if (!vendedor) {
    return NextResponse.json(
      { error: "Vendedor não encontrado" },
      { status: 404 }
    );
  }

  const { password: _, ...safe } = vendedor;
  return NextResponse.json(safe);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = getAuthUser(request);
  if (!auth) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  if (auth.role === "VENDEDOR") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const vendedor = await prisma.user.findFirst({
    where: { id, role: "VENDEDOR" },
  });

  if (!vendedor) {
    return NextResponse.json(
      { error: "Vendedor não encontrado" },
      { status: 404 }
    );
  }

  const body = await request.json();
  const { name, email, active } = body;

  const data: Record<string, unknown> = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (active !== undefined) data.active = active;

  const updated = await prisma.user.update({
    where: { id },
    data,
  });

  const { password: _, ...safe } = updated;
  return NextResponse.json(safe);
}
