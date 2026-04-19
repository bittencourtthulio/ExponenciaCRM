import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@admin.com.br" },
    update: {},
    create: {
      email: "admin@admin.com.br",
      password: hashedPassword,
      name: "Admin",
      role: Role.DONO,
      active: true,
    },
  });

  console.log(`Seed completed: ${admin.email} (${admin.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
