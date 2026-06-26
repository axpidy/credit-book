import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function reset(email: string, newPassword: string) {
  const hash = await bcrypt.hash(newPassword, 10);
  await prisma.user.updateMany({
    where: { email },
    data: { password: hash },
  });
  console.log(`Password untuk ${email} berhasil di-reset`);
}

const [,, email, pwd] = process.argv;
if (!email || !pwd) {
  console.error("Gunakan: node scripts/reset-admin.ts <email> <passwordBaru>");
  process.exit(1);
}
reset(email, pwd).finally(() => prisma.$disconnect());
