"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/logger";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cached, CACHE_TAGS } from "@/lib/data-cache";
import { z } from "zod";
import { computeLoanStatus, computeRiskStatus } from "@/lib/loan-utils";

const BorrowerSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter").max(100),
  phone: z.string().min(8, "Nomor telepon minimal 8 angka").regex(/^[0-9+-\s]+$/, "Format telepon tidak valid"),
  address: z.string().min(5, "Alamat terlalu pendek"),
});

export async function getBorrowers(cursor?: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  try {
    // Fetch borrowers with minimal selects instead of deep includes
    const borrowers = await prisma.borrower.findMany({
      take: 21,
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        phone: true,
        address: true,
        createdAt: true,
        loans: {
          select: {
            id: true,
            amount: true,
            remainingBalance: true,
            totalToPay: true,
            status: true,
            paymentFrequency: true,
            startDate: true,
            // Only need last payment for status computation
            payments: {
              orderBy: { paymentDate: "desc" },
              take: 1,
              select: {
                paymentDate: true,
                paymentType: true,
              },
            },
          },
        },
      },
    });

    const enrichedBorrowers = borrowers.map((b) => {
      let totalRemainingBalance = 0;
      let totalTurnover = 0;
      let totalPaidAmount = 0;
      let totalToPayAmount = 0;
      let activeLoanCount = 0;

      const loanStatuses = b.loans.map((loan) => {
        totalTurnover += Number(loan.amount);
        totalRemainingBalance += Number(loan.remainingBalance);
        totalToPayAmount += Number(loan.totalToPay);
        totalPaidAmount += Number(loan.totalToPay) - Number(loan.remainingBalance);

        const effectiveStatus = computeLoanStatus(
          loan.status,
          loan.paymentFrequency,
          loan.startDate,
          loan.payments
        );
        if (
          effectiveStatus === "ACTIVE" ||
          effectiveStatus === "OVERDUE" ||
          effectiveStatus === "DEFAULTED"
        ) {
          activeLoanCount++;
        }
        return { status: effectiveStatus };
      });

      const riskStatus = computeRiskStatus(loanStatuses);

      return {
        id: b.id,
        name: b.name,
        phone: b.phone,
        address: b.address,
        createdAt: b.createdAt,
        totalLoansCount: b.loans.length,
        activeLoanCount,
        totalRemainingBalance,
        totalTurnover,
        riskStatus,
        repaymentProgress: totalToPayAmount > 0 ? (totalPaidAmount / totalToPayAmount) * 100 : 0,
      };
    });

    const nextCursor = enrichedBorrowers.length === 21 ? enrichedBorrowers[19].id : null;
    return { borrowers: enrichedBorrowers.slice(0, 20), nextCursor };
  } catch (error) {
    console.error("Error fetching borrowers:", error);
    throw new Error("Failed to fetch borrowers");
  }
}

/** Cached version for server components */
export const getCachedBorrowers = cached(
  () => getBorrowers(),
  ["borrowers-list"],
  { revalidate: 60, tags: [CACHE_TAGS.BORROWERS] }
);

export async function getBorrowerById(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  try {
    const borrower = await prisma.borrower.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        phone: true,
        address: true,
        createdAt: true,
        loans: {
          select: {
            id: true,
            amount: true,
            remainingBalance: true,
            totalToPay: true,
            loanType: true,
            interestType: true,
            interestValue: true,
            status: true,
            paymentFrequency: true,
            duration: true,
            startDate: true,
            disbursementMethod: true,
            description: true,
            payments: {
              orderBy: { paymentDate: "desc" },
              select: {
                id: true,
                amountPaid: true,
                paymentDate: true,
                paymentType: true,
                paymentMethod: true,
              },
            },
          },
        },
      },
    });

    if (!borrower) return null;

    let activeLoanCount = 0;
    let completedLoansCount = 0;
    let overdueLoansCount = 0;
    let totalRemainingBalance = 0;
    let totalTurnover = 0;

    borrower.loans.forEach((loan) => {
      const effectiveStatus = computeLoanStatus(
        loan.status,
        loan.paymentFrequency,
        loan.startDate,
        loan.payments
      );

      if (effectiveStatus === "COMPLETED") {
        completedLoansCount++;
        return;
      }

      if (effectiveStatus === "OVERDUE" || effectiveStatus === "DEFAULTED") overdueLoansCount++;
      if (
        effectiveStatus === "ACTIVE" ||
        effectiveStatus === "OVERDUE" ||
        effectiveStatus === "DEFAULTED"
      )
        activeLoanCount++;

      totalRemainingBalance += Number(loan.remainingBalance);
      totalTurnover += Number(loan.amount);
    });

    const enrichedLoans = borrower.loans.map((loan) => {
      const effectiveStatus = computeLoanStatus(
        loan.status,
        loan.paymentFrequency,
        loan.startDate,
        loan.payments
      );

      return {
        ...loan,
        amount: Number(loan.amount),
        remainingBalance: Number(loan.remainingBalance),
        totalToPay: Number(loan.totalToPay),
        interestValue: Number(loan.interestValue),
        payments: loan.payments.map((p) => ({
          ...p,
          amountPaid: Number(p.amountPaid),
        })),
        overdue:
          effectiveStatus === "OVERDUE" || effectiveStatus === "DEFAULTED",
        status: effectiveStatus,
      };
    });

    return {
      ...borrower,
      loans: enrichedLoans,
      totalLoansCount: borrower.loans.length,
      activeLoanCount,
      totalRemainingBalance,
      totalTurnover,
      completedLoansCount,
      overdueLoansCount,
      activeLoans: enrichedLoans.filter(
        (l) =>
          l.status === "ACTIVE" || l.status === "OVERDUE" || l.status === "DEFAULTED"
      ),
    };
  } catch (error) {
    console.error("Error fetching borrower:", error);
    throw new Error("Failed to fetch borrower");
  }
}

export async function createBorrower(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const data = {
      name: formData.get("name") as string,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string,
    };

    const validatedData = BorrowerSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: validatedData.error.issues[0].message };
    }

    const borrower = await prisma.borrower.create({
      data: validatedData.data,
    });

    await logActivity({
      action: "CREATE",
      modelType: "BORROWER",
      description: `Menambahkan nasabah baru: ${validatedData.data.name}`,
      payload: { id: borrower.id, name: validatedData.data.name, phone: validatedData.data.phone },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error creating borrower:", error);
    return { success: false, error: "Gagal menyimpan data nasabah." };
  }
}

export async function updateBorrower(id: string, formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const data = {
      name: formData.get("name") as string,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string,
    };

    const validatedData = BorrowerSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: validatedData.error.issues[0].message };
    }

    await prisma.borrower.update({
      where: { id },
      data: validatedData.data,
    });

    await logActivity({
      action: "UPDATE",
      modelType: "BORROWER",
      description: `Memperbarui data nasabah: ${validatedData.data.name}`,
      payload: { id, name: validatedData.data.name, phone: validatedData.data.phone },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error updating borrower:", error);
    return { success: false, error: "Gagal memperbarui data nasabah." };
  }
}

export async function deleteBorrower(id: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const borrower = await prisma.borrower.findUnique({
      where: { id },
      select: { id: true, name: true },
    });
    if (!borrower) return { success: false, error: "Nasabah tidak ditemukan" };

    const loanCount = await prisma.loan.count({
      where: { borrowerId: id },
    });

    if (loanCount > 0) {
      return { success: false, error: "Gagal: Nasabah memiliki data pinjaman. Hapus pinjaman terlebih dahulu." };
    }

    await prisma.borrower.delete({
      where: { id },
    });

    await logActivity({
      action: "DELETE",
      modelType: "BORROWER",
      description: `Menghapus nasabah: ${borrower.name}`,
      payload: { id, name: borrower.name },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error deleting borrower:", error);
    return { success: false, error: "Failed to delete borrower" };
  }
}

export async function importBorrowersCSV(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  try {
    const file = formData.get("file") as File;
    if (!file) return { success: false, error: "File tidak ditemukan" };

    const text = await file.text();
    const lines = text.split("\n").filter((line) => line.trim());

    if (lines.length < 2) {
      return { success: false, error: "File CSV kosong atau hanya header" };
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const nameIdx = headers.findIndex((h) => h === "nama" || h === "name");
    const phoneIdx = headers.findIndex(
      (h) => h === "telepon" || h === "phone" || h === "telp" || h === "no_telp"
    );
    const addressIdx = headers.findIndex((h) => h === "alamat" || h === "address");

    if (nameIdx === -1) {
      return { success: false, error: "Kolom 'nama' tidak ditemukan di CSV. Pastikan header: nama, telepon, alamat" };
    }

    const results = { success: 0, failed: 0, errors: [] as string[] };

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
      const name = cols[nameIdx] || "";
      const phone = phoneIdx >= 0 ? cols[phoneIdx] || "" : "";
      const address = addressIdx >= 0 ? cols[addressIdx] || "" : "";

      if (!name || name.length < 3) {
        results.failed++;
        results.errors.push(`Baris ${i + 1}: Nama tidak valid ("${name}")`);
        continue;
      }

      try {
        await prisma.borrower.create({
          data: { name, phone, address: address || "-" },
        });
        results.success++;
      } catch (err) {
        results.failed++;
        results.errors.push(`Baris ${i + 1}: Gagal menyimpan "${name}"`);
      }
    }

    await logActivity({
      action: "CREATE",
      modelType: "BORROWER",
      description: `Import CSV: ${results.success} berhasil, ${results.failed} gagal`,
      payload: { success: results.success, failed: results.failed },
      userId: session.user.id,
    });

    revalidatePath("/", "layout");
    return { success: true, failed: results.failed, errors: results.errors };
  } catch (error) {
    console.error("Error importing CSV:", error);
    return { success: false, error: "Gagal memproses file CSV" };
  }
}