import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@kelolakas.com";
  const password = "admin123";
  const name = "Administrator";

  console.log("Memulai proses seeding admin...");

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
    },
    create: {
      email,
      name,
      password: hashedPassword,
    },
  });

  console.log("=========================================");
  console.log("BERHASIL: Admin telah dibuat/diperbarui.");
  console.log(`Email: ${admin.email}`);
  console.log(`Password: ${password} (Telah di-hash)`);
  console.log("=========================================");
}

main()
  .catch((e) => {
    console.error("Gagal membuat admin:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
