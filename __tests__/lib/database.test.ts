import { PrismaClient, Role, Stage } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Database schema — tables and seed", () => {
  test("User table exists and has correct columns", async () => {
    const result = await prisma.$queryRaw<
      { name: string; type: string; notnull: number }[]
    >`PRAGMA table_info(User)`;

    const columnNames = result.map((col) => col.name);

    expect(columnNames).toContain("id");
    expect(columnNames).toContain("email");
    expect(columnNames).toContain("password");
    expect(columnNames).toContain("name");
    expect(columnNames).toContain("role");
    expect(columnNames).toContain("active");
    expect(columnNames).toContain("createdAt");
    expect(columnNames).toContain("updatedAt");
  });

  test("Lead table exists and has correct columns", async () => {
    const result = await prisma.$queryRaw<
      { name: string; type: string; notnull: number }[]
    >`PRAGMA table_info(Lead)`;

    const columnNames = result.map((col) => col.name);

    expect(columnNames).toContain("id");
    expect(columnNames).toContain("name");
    expect(columnNames).toContain("company");
    expect(columnNames).toContain("email");
    expect(columnNames).toContain("phone");
    expect(columnNames).toContain("estimatedValue");
    expect(columnNames).toContain("saasPlan");
    expect(columnNames).toContain("stage");
    expect(columnNames).toContain("userId");
    expect(columnNames).toContain("createdAt");
    expect(columnNames).toContain("updatedAt");
  });

  test("Lead has foreign key to User", async () => {
    const result = await prisma.$queryRaw<
      { sql: string }[]
    >`SELECT sql FROM sqlite_master WHERE type='foreign_key' OR (type='table' AND name='Lead')`;

    const tableDef = result.find((r) => r.sql.includes("Lead"));
    expect(tableDef?.sql).toMatch(/REFERENCES\s+"User"/i);
  });

  test("seed created admin@admin.com.br with role DONO", async () => {
    const admin = await prisma.user.findUnique({
      where: { email: "admin@admin.com.br" },
    });

    expect(admin).not.toBeNull();
    expect(admin!.name).toBe("Admin");
    expect(admin!.role).toBe(Role.DONO);
    expect(admin!.active).toBe(true);
  });

  test("seed admin password is hashed with bcryptjs", async () => {
    const admin = await prisma.user.findUnique({
      where: { email: "admin@admin.com.br" },
    });

    expect(admin).not.toBeNull();
    const isValid = await bcrypt.compare("admin", admin!.password);
    expect(isValid).toBe(true);
  });
});
