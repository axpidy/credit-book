"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getReportData() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");
    // Fetch all loans for "Total Pencairan"
    const loans = await prisma.loan.findMany({
      include: {
        borrower: true,
      },
      orderBy: { startDate: "desc" },
    });

    // Fetch all payments for "Total Masuk"
    const payments = await prisma.payment.findMany({
      include: {
        loan: {
          include: { borrower: true },
        },
      },
      orderBy: { paymentDate: "desc" },
    });

    const totalPencairan = loans.reduce((sum, loan) => sum + Number(loan.amount), 0);
    const totalMasuk = payments.reduce((sum, pay) => sum + Number(pay.amountPaid), 0);
    const saldoBerjalan = totalMasuk - totalPencairan; // Simple cashflow proxy

    // Format transactions for the table (combining loans given out and payments received)
    const transactions = [
      ...loans.map(loan => ({
        id: `L-${loan.id}`,
        date: loan.startDate,
        description: `Pencairan Pinjaman (${loan.disbursementMethod})`,
        borrowerName: loan.borrower.name,
        debit: 0,
        kredit: Number(loan.amount),
        type: "LOAN" as const
      })),
      ...payments.map(pay => ({
        id: `P-${pay.id}`,
        date: pay.paymentDate,
        description: pay.paymentType === 'INTEREST' 
          ? `Bayar Bunga (${pay.paymentMethod})` 
          : pay.paymentType === 'PRINCIPAL' 
            ? `Pelunasan Pokok (${pay.paymentMethod})` 
            : `Angsuran Pinjaman (${pay.paymentMethod})`,
        borrowerName: pay.loan.borrower.name,
        debit: Number(pay.amountPaid),
        kredit: 0,
        type: "PAYMENT" as const
      }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime()); // Sort newest first

    return {
      summary: {
        totalPencairan,
        totalMasuk,
        saldoBerjalan,
      },
      transactions
    };
  } catch (error) {
    console.error("Error fetching report data:", error);
    throw new Error("Failed to fetch report data");
  }
}
