import { PrismaClient } from "@prisma/client";

describe("Prisma singleton (src/lib/prisma.ts)", () => {
  beforeEach(() => {
    jest.resetModules();
    const g = globalThis as unknown as { prisma: PrismaClient | undefined };
    delete g.prisma;
  });

  afterAll(() => {
    const g = globalThis as unknown as { prisma: PrismaClient | undefined };
    delete g.prisma;
  });

  test("exported value is a valid PrismaClient instance", async () => {
    const { prisma } = await import("@/lib/prisma");

    expect(typeof prisma.$connect).toBe("function");
    expect(typeof prisma.$disconnect).toBe("function");
    expect(typeof prisma.$queryRaw).toBe("function");
    expect(typeof prisma.$executeRaw).toBe("function");
    expect(typeof prisma.user).toBe("object");
    expect(typeof prisma.lead).toBe("object");
    expect(typeof prisma.user.findMany).toBe("function");
    expect(typeof prisma.lead.findMany).toBe("function");

    await prisma.$disconnect();
  });

  test("multiple imports return the exact same instance (singleton)", async () => {
    const mod1 = await import("@/lib/prisma");
    const mod2 = await import("@/lib/prisma");

    expect(mod1.prisma).toBe(mod2.prisma);

    const { default: defaultExport } = await import("@/lib/prisma");
    expect(defaultExport).toBe(mod1.prisma);

    await mod1.prisma.$disconnect();
  });
});
