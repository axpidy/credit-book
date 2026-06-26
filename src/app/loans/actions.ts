"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/logger";
import { formatCurrency } from "@/lib/utils";
import { computeLoanStatus } from "@/lib/loan-utils";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cached, CACHE_TAGS } from "@/lib/data-cache";
import { z } from "zod";

const LoanSchema = z.object({
  borrowerId: z.string().min(1, "Nasabah wajib dipilih"),
  amount: z.number().min(1000, "Nominal pinjaman terlalu kecil"),
  interestType: z.enum(["PERCENTAGE", "NOMINAL"]),
  interestValue: z.number().min(0, "Bunga tidak boleh negatif"),
  paymentFrequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "ONCE"]),
  startDate: z.date(),
  loanType: z.enum(["FIXED", "PERIODIC"]).default("FIXED"),
  disbursementMethod: z.string().min(1, "Metode pencairan wajib diisi"),
  description: z.string().optional(),
  duration: z.number().min(0).default(0),
});

const PaymentSchema = z.object({
  loanId: z.string().min(1, "Pinjaman wajib dipilih"),
  amountPaid: z.number().min(100, "Nominal setoran tidak valid"),
  paymentDate: z.date(),
  paymentMethod: z.string().min(1, "Metode pembayaran wajib diisi"),
  paymentType: z.enum(["INSTALLMENT", "INTEREST", "PRINCIPAL"]).default("INSTALLMENT"),
});

export async function getLoans(cursor?: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  try {
    // Only fetch what we need - use select instead of include
    const loans = await prisma.loan.findMany({
      take: 21,
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: "desc" },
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
        createdAt: true,
        borrowerId: true,
        borrower: {
          select: {
            id: true,
            name: true,
            phone: true,
            address: true,
          },
        },
        payments: {
          orderBy: { paymentDate: "desc" },
          take: 5, // Only need last 5 payments for status computation
          select: {
            id: true,
            amountPaid: true,
            paymentDate: true,
            paymentType: true,
            paymentMethod: true,
          },
        },
      },
    });

    // Get totalInterestPaid via aggregation for efficiency
    const loanIds = loans.map((l) => l.id);
    const interestAggs = await prisma.payment.groupBy({
      by: ["loanId"],
      where: {
        loanId: { in: loanIds },
        paymentType: "INTEREST",
      },
      _sum: { amountPaid: true },
    });
    const interestMap = new Map(interestAggs.map((i) => [i.loanId, Number(i._sum.amountPaid || 0)]));

    const enrichedLoans = loans.map((loan) => {
      const effectiveStatus = computeLoanStatus(
        loan.status,
        loan.paymentFrequency,
        loan.startDate,
        loan.payments
      );

      return {
        ...loan,
        amount: Number(loan.amount),
        interestValue: Number(loan.interestValue),
        totalToPay: Number(loan.totalToPay),
        remainingBalance: Number(loan.remainingBalance),
        payments: loan.payments.map((p) => ({
          ...p,
          amountPaid: Number(p.amountPaid),
        })),
        totalInterestPaid: interestMap.get(loan.id) || 0,
        status: effectiveStatus,
      };
    });

    const nextCursor = enrichedLoans.length === 21 ? enrichedLoans[19].id : null;
    return { loans: enrichedLoans.slice(0, 20), nextCursor };
  } catch (error) {
    console.error("Error fetching loans:", error);
    throw new Error("Failed to fetch loans");
  }
}

/** Cached version for server components */
export const getCachedLoans = cached(
  () => getLoans(),
  ["loans-list"],
  { revalidate: 60, tags: [CACHE_TAGS.LOANS] }
);

export async function getLoanById(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  try {
    const loan = await prisma.loan.findUnique({
      where: { id },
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
        createdAt: true,
        borrowerId: true,
        borrower: {
          select: {
            id: true,
            name: true,
            phone: true,
            address: true,
          },
        },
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
    });

    if (!loan) return null;

    const effectiveStatus = computeLoanStatus(
      loan.status,
      loan.paymentFrequency,
      loan.startDate,
      loan.payments
    );

    return {
      ...loan,
      amount: Number(loan.amount),
      interestValue: Number(loan.interestValue),
      totalToPay: Number(loan.totalToPay),
      remainingBalance: Number(loan.remainingBalance),
      payments: loan.payments.map((p) => ({
        ...p,
        amountPaid: Number(p.amountPaid),
      })),
      status: effectiveStatus,
    };
  } catch (error) {
    console.error("Error fetching loan details:", error);
    throw new Error("Failed to fetch loan details");
  }
}

export async function createLoan(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const data = {
      borrowerId: formData.get("borrowerId") as string,
      amount: Number(formData.get("amount")),
      interestType: formData.get("interestType") as string,
      interestValue: Number(formData.get("interestValue")),
      paymentFrequency: formData.get("paymentFrequency") as string,
      startDate: new Date(formData.get("startDate") as string),
      loanType: (formData.get("loanType") as string) || "FIXED",
      disbursementMethod: (formData.get("disbursementMethod") as string) || "Tunai",
      description: formData.get("description") as string,
      duration: Number(formData.get("duration") || 0),
    };

    const validatedData = LoanSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: validatedData.error.issues[0].message };
    }

    const {
      borrowerId,
      amount,
      interestType,
      interestValue,
      paymentFrequency,
      startDate,
      loanType,
      disbursementMethod,
      description,
      duration,
    } = validatedData.data;

    let interest = 0;
    if (interestType === "PERCENTAGE") {
      interest = amount * (interestValue / 100);
    } else {
      interest = interestValue;
    }

    const totalToPay = loanType === "FIXED" ? amount + interest : amount;

    const borrower = await prisma.borrower.findUnique({ where: { id: borrowerId } });
    const borrowerName = borrower?.name || "Nasabah";

    const loan = await prisma.loan.create({
      data: {
        borrowerId,
        amount,
        interestType,
        interestValue,
        paymentFrequency,
        duration,
        totalToPay,
        remainingBalance: totalToPay,
        startDate,
        loanType,
        disbursementMethod,
        description,
        status: "ACTIVE",
      },
    });

    await logActivity({
      action: "CREATE",
      modelType: "LOAN",
      description: `Menerbitkan pinjaman baru untuk ${borrowerName} senilai ${formatCurrency(amount)} (${disbursementMethod})`,
      payload: { id: loan.id, borrower: borrowerName, amount },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: any) {
    console.error("Error creating loan:", error);
    return { success: false, error: error.message || "Failed to create loan" };
  }
}

export async function createPayment(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const data = {
      loanId: formData.get("loanId") as string,
      amountPaid: Number(formData.get("amountPaid")),
      paymentDate: new Date(formData.get("paymentDate") as string),
      paymentMethod: formData.get("paymentMethod") as string,
      paymentType: (formData.get("paymentType") as string) || "INSTALLMENT",
    };

    const validatedData = PaymentSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: validatedData.error.issues[0].message };
    }

    const { loanId, amountPaid, paymentDate, paymentMethod, paymentType } = validatedData.data;

    const loan = await prisma.loan.findUnique({
      where: { id: loanId },
      select: {
        id: true,
        remainingBalance: true,
        status: true,
        borrower: { select: { name: true } },
      },
    });
    if (!loan) throw new Error("Loan not found");

    if (
      (paymentType === "INSTALLMENT" || paymentType === "PRINCIPAL") &&
      amountPaid > Number(loan.remainingBalance)
    ) {
      return { success: false, error: "Jumlah bayar melebihi sisa saldo" };
    }

    const newRemainingBalance =
      paymentType === "INSTALLMENT" || paymentType === "PRINCIPAL"
        ? Number(loan.remainingBalance) - amountPaid
        : Number(loan.remainingBalance);

    const newStatus = newRemainingBalance <= 0 ? "COMPLETED" : loan.status;

    const [payment] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          loanId,
          amountPaid,
          paymentDate,
          paymentMethod,
          paymentType,
        },
      }),
      prisma.loan.update({
        where: { id: loanId },
        data: {
          remainingBalance: newRemainingBalance,
          status: newStatus,
        },
      }),
    ]);

    await logActivity({
      action: "CREATE",
      modelType: "PAYMENT",
      description: `Mencatat setoran dari ${loan.borrower.name} senilai ${formatCurrency(amountPaid)} via ${paymentMethod}`,
      payload: { id: payment.id, loanId, borrower: loan.borrower.name, amountPaid },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error creating payment:", error);
    return { success: false, error: "Failed to process payment" };
  }
}

const LoanEditSchema = z.object({
  amount: z.number().min(1000).optional(),
  interestValue: z.number().min(0).optional(),
  interestType: z.enum(["PERCENTAGE", "NOMINAL"]).optional(),
  paymentFrequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "ONCE"]).optional(),
  duration: z.number().min(0).optional(),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "COMPLETED"]).optional(),
});

export async function updatePayment(
  id: string,
  data: { amountPaid: number; paymentDate: string; paymentMethod: string }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    if (data.amountPaid <= 0) {
      return { success: false, error: "Jumlah bayar harus lebih dari 0" };
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
      select: {
        id: true,
        amountPaid: true,
        paymentType: true,
        loan: {
          select: {
            id: true,
            remainingBalance: true,
            status: true,
            borrower: { select: { name: true } },
          },
        },
      },
    });

    if (!payment) {
      return { success: false, error: "Payment not found" };
    }

    const oldAmount = Number(payment.amountPaid);
    const newAmount = data.amountPaid;
    const loan = payment.loan;
    const isBalanceAffecting =
      payment.paymentType === "INSTALLMENT" || payment.paymentType === "PRINCIPAL";

    let remainingBalance = Number(loan.remainingBalance);
    if (isBalanceAffecting) {
      remainingBalance = remainingBalance + oldAmount - newAmount;
    }

    const newStatus = remainingBalance <= 0 ? "COMPLETED" : loan.status;

    const transactionOps: any[] = [
      prisma.payment.update({
        where: { id },
        data: {
          amountPaid: newAmount,
          paymentDate: new Date(data.paymentDate),
          paymentMethod: data.paymentMethod,
        },
      }),
    ];

    if (isBalanceAffecting) {
      transactionOps.push(
        prisma.loan.update({
          where: { id: loan.id },
          data: {
            remainingBalance: Math.max(0, remainingBalance),
            status: newStatus,
          },
        })
      );
    }

    await prisma.$transaction(transactionOps);

    await logActivity({
      action: "UPDATE",
      modelType: "PAYMENT",
      description: `Mengubah setoran ${loan.borrower.name} dari ${formatCurrency(oldAmount)} menjadi ${formatCurrency(newAmount)}`,
      payload: { id, loanId: loan.id, borrower: loan.borrower.name, oldAmount, newAmount },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: any) {
    console.error("Error updating payment:", error);
    return { success: false, error: error.message || "Failed to update payment" };
  }
}

export async function deletePayment(id: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const payment = await prisma.payment.findUnique({
      where: { id },
      select: {
        id: true,
        amountPaid: true,
        paymentType: true,
        loan: {
          select: {
            id: true,
            remainingBalance: true,
            borrower: { select: { name: true } },
          },
        },
      },
    });

    if (!payment) {
      return { success: false, error: "Payment not found" };
    }

    const loan = payment.loan;
    const isBalanceAffecting =
      payment.paymentType === "INSTALLMENT" || payment.paymentType === "PRINCIPAL";

    const transactionOps: any[] = [
      prisma.payment.delete({ where: { id } }),
    ];

    if (isBalanceAffecting) {
      const newRemainingBalance = Number(loan.remainingBalance) + Number(payment.amountPaid);
      transactionOps.push(
        prisma.loan.update({
          where: { id: loan.id },
          data: { remainingBalance: newRemainingBalance, status: "ACTIVE" },
        })
      );
    }

    await prisma.$transaction(transactionOps);

    await logActivity({
      action: "DELETE",
      modelType: "PAYMENT",
      description: `Menghapus setoran ${loan.borrower.name} senilai ${formatCurrency(Number(payment.amountPaid))}`,
      payload: { id, loanId: loan.id, borrower: loan.borrower.name, amountPaid: Number(payment.amountPaid) },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting payment:", error);
    return { success: false, error: error.message || "Failed to delete payment" };
  }
}

export async function updateLoan(
  id: string,
  data: {
    amount?: number;
    interestValue?: number;
    interestType?: string;
    paymentFrequency?: string;
    duration?: number;
    description?: string;
    status?: string;
  }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const validatedData = LoanEditSchema.safeParse(data);
    if (!validatedData.success) {
      return { success: false, error: validatedData.error.issues[0].message };
    }

    const loan = await prisma.loan.findUnique({
      where: { id },
      select: {
        id: true,
        amount: true,
        interestValue: true,
        interestType: true,
        totalToPay: true,
        remainingBalance: true,
        loanType: true,
        borrower: { select: { name: true } },
      },
    });

    if (!loan) {
      return { success: false, error: "Loan not found" };
    }

    const updateData: Record<string, any> = { ...validatedData.data };
    const recalculate =
      validatedData.data.amount !== undefined ||
      validatedData.data.interestValue !== undefined ||
      validatedData.data.interestType !== undefined;

    if (recalculate && loan.loanType === "FIXED") {
      const newAmount = validatedData.data.amount ?? Number(loan.amount);
      const newInterestValue =
        validatedData.data.interestValue ?? Number(loan.interestValue);
      const newInterestType = validatedData.data.interestType ?? loan.interestType;

      let interest = 0;
      if (newInterestType === "PERCENTAGE") {
        interest = newAmount * (newInterestValue / 100);
      } else {
        interest = newInterestValue;
      }

      const newTotalToPay = newAmount + interest;
      const oldTotalToPay = Number(loan.totalToPay);
      const diff = newTotalToPay - oldTotalToPay;
      const newRemainingBalance = Math.max(0, Number(loan.remainingBalance) + diff);

      updateData.totalToPay = newTotalToPay;
      updateData.remainingBalance = newRemainingBalance;

      if (newRemainingBalance <= 0) {
        updateData.status = "COMPLETED";
      }
    }

    await prisma.loan.update({
      where: { id },
      data: updateData,
    });

    await logActivity({
      action: "UPDATE",
      modelType: "LOAN",
      description: `Mengubah data pinjaman ${loan.borrower.name}`,
      payload: { id, borrower: loan.borrower.name, changes: validatedData.data },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: any) {
    console.error("Error updating loan:", error);
    return { success: false, error: error.message || "Failed to update loan" };
  }
}

export async function deleteLoan(id: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const loan = await prisma.loan.findUnique({
      where: { id },
      select: {
        id: true,
        amount: true,
        status: true,
        borrower: { select: { name: true } },
      },
    });

    if (!loan) {
      return { success: false, error: "Loan not found" };
    }

    if (loan.status === "COMPLETED") {
      return { success: false, error: "Pinjaman yang sudah lunas tidak dapat dihapus" };
    }

    await prisma.$transaction([
      prisma.payment.deleteMany({
        where: { loanId: id },
      }),
      prisma.loan.delete({
        where: { id },
      }),
    ]);

    await logActivity({
      action: "DELETE",
      modelType: "LOAN",
      description: `Menghapus data pinjaman untuk ${loan.borrower.name} senilai ${formatCurrency(Number(loan.amount))}`,
      payload: { id, borrower: loan.borrower.name },
      userId: (session.user as any)?.id,
    });

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error deleting loan:", error);
    return { success: false, error: "Failed to delete loan" };
  }
}