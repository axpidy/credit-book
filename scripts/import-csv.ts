import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import Papa from "papaparse";

const prisma = new PrismaClient();

const CSV_DIR = "D:\\Home\\Downloads";

interface UserRow {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string;
}

interface BorrowerRow {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

interface LoanRow {
  id: string;
  borrowerId: string;
  amount: string;
  interestType: string;
  interestValue: string;
  paymentFrequency: string;
  duration: string;
  totalToPay: string;
  remainingBalance: string;
  status: string;
  startDate: string;
  createdAt: string;
  updatedAt: string;
  loanType: string;
  disbursementMethod: string;
  description: string;
}

interface PaymentRow {
  id: string;
  loanId: string;
  amountPaid: string;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber: string;
  proofPath: string;
  createdAt: string;
  updatedAt: string;
  paymentType: string;
}

interface ActivityLogRow {
  id: string;
  userId: string;
  action: string;
  modelType: string;
  description: string;
  payload: string;
  createdAt: string;
  updatedAt: string;
}

function readCSV<T>(filePath: string): T[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const result = Papa.parse<T>(content, { header: true, skipEmptyLines: true });
  return result.data;
}

async function main() {
  console.log("Memulai impor data dari CSV...\n");

  // ── 1. User ──
  console.log("1. Mengimpor User...");
  const users = readCSV<UserRow>(path.join(CSV_DIR, "User.csv"));
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id,
        name: u.name,
        email: u.email,
        password: u.password,
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(u.updatedAt),
      },
    });
  }
  console.log(`   ${users.length} user berhasil diimpor`);

  // ── 2. Borrower ──
  console.log("2. Mengimpor Nasabah...");
  const borrowers = readCSV<BorrowerRow>(path.join(CSV_DIR, "Borrower.csv"));
  for (const b of borrowers) {
    await prisma.borrower.upsert({
      where: { id: b.id },
      update: {},
      create: {
        id: b.id,
        name: b.name,
        phone: b.phone,
        address: b.address,
        createdAt: new Date(b.createdAt),
        updatedAt: new Date(b.updatedAt),
      },
    });
  }
  console.log(`   ${borrowers.length} nasabah berhasil diimpor`);

  // ── 3. Loan ──
  console.log("3. Mengimpor Pinjaman...");
  const loans = readCSV<LoanRow>(path.join(CSV_DIR, "Loan.csv"));
  for (const l of loans) {
    await prisma.loan.upsert({
      where: { id: l.id },
      update: {},
      create: {
        id: l.id,
        borrowerId: l.borrowerId,
        amount: parseFloat(l.amount),
        interestType: l.interestType,
        interestValue: parseFloat(l.interestValue),
        paymentFrequency: l.paymentFrequency,
        duration: parseInt(l.duration) || 0,
        totalToPay: parseFloat(l.totalToPay),
        remainingBalance: parseFloat(l.remainingBalance),
        status: l.status,
        loanType: l.loanType || "FIXED",
        disbursementMethod: l.disbursementMethod || "Tunai",
        description: l.description || null,
        startDate: new Date(l.startDate),
        createdAt: new Date(l.createdAt),
        updatedAt: new Date(l.updatedAt),
      },
    });
  }
  console.log(`   ${loans.length} pinjaman berhasil diimpor`);

  // ── 4. Payment ──
  console.log("4. Mengimpor Setoran...");
  const payments = readCSV<PaymentRow>(path.join(CSV_DIR, "Payment.csv"));
  for (const p of payments) {
    await prisma.payment.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        loanId: p.loanId,
        amountPaid: parseFloat(p.amountPaid),
        paymentDate: new Date(p.paymentDate),
        paymentMethod: p.paymentMethod,
        referenceNumber: p.referenceNumber || null,
        proofPath: p.proofPath || null,
        paymentType: p.paymentType || "INSTALLMENT",
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      },
    });
  }
  console.log(`   ${payments.length} setoran berhasil diimpor`);

  // ── 5. ActivityLog (batch upsert for speed) ──
  console.log("5. Mengimpor Log Aktivitas...");
  const logs = readCSV<ActivityLogRow>(path.join(CSV_DIR, "ActivityLog.csv"));
  const chunkSize = 50;
  let importedLogs = 0;
  for (let i = 0; i < logs.length; i += chunkSize) {
    const chunk = logs.slice(i, i + chunkSize);
    try {
      const created = await prisma.activityLog.createMany({
        data: chunk.map((log) => ({
          id: log.id,
          userId: log.userId || null,
          action: log.action,
          modelType: log.modelType,
          description: log.description,
          payload: log.payload || null,
          createdAt: new Date(log.createdAt),
          updatedAt: new Date(log.updatedAt),
        })),
        skipDuplicates: true,
      });
      importedLogs += created.count;
    } catch (err) {
      console.warn(`   ⚠ Gagal batch ${Math.floor(i / chunkSize) + 1}: ${(err as Error).message}`);
    }
  }
  console.log(`   ${importedLogs} log aktivitas berhasil diimpor`);

  console.log("\n✓ Semua data berhasil diimpor!");
}

main()
  .catch((e) => {
    console.error("Gagal:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
