"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { computeLoanStatus } from "@/lib/loan-utils";
import { cached, CACHE_TAGS } from "@/lib/data-cache";
import { revalidateTag } from "next/cache";

export async function getDashboardStats() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // Parallel queries with optimized aggregation
    const [
      { _count: borrowerCount },
      activeLoans,
      monthlyPayments,
      recentPayments,
      { _count: allLoansCount },
      { _count: completedLoansCount },
      monthlyPaymentAgg,
    ] = await Promise.all([
      // 1. Total borrowers (count only - cheap)
      prisma.borrower.aggregate({ _count: true }),

      // 2. Active loans with minimal data
      prisma.loan.findMany({
        where: { status: { in: ["ACTIVE", "OVERDUE"] } },
        select: {
          id: true,
          amount: true,
          remainingBalance: true,
          totalToPay: true,
          interestValue: true,
          status: true,
          paymentFrequency: true,
          startDate: true,
          loanType: true,
          payments: {
            where: { paymentType: { in: ["INSTALLMENT", "PRINCIPAL"] } },
            orderBy: { paymentDate: "desc" },
            take: 1,
            select: { paymentDate: true, paymentType: true },
          },
        },
      }),

      // 3. All payments this month (lightweight)
      prisma.payment.findMany({
        where: {
          paymentDate: { gte: firstDayOfMonth },
        },
        select: {
          amountPaid: true,
          paymentType: true,
        },
      }),

      // 4. Recent activities (4 latest payments with borrower name)
      prisma.payment.findMany({
        take: 4,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          paymentType: true,
          amountPaid: true,
          paymentMethod: true,
          paymentDate: true,
          loan: {
            select: {
              borrower: {
                select: { name: true },
              },
            },
          },
        },
      }),

      // 5. All loans count
      prisma.loan.aggregate({ _count: true }),

      // 6. Completed loans count
      prisma.loan.aggregate({
        where: { status: "COMPLETED" },
        _count: true,
      }),

      // 7. Monthly payment trends (optimized with group by approach)
      prisma.payment.findMany({
        where: {
          paymentDate: { gte: sixMonthsAgo },
        },
        select: {
          amountPaid: true,
          paymentDate: true,
          paymentType: true,
        },
      }),
    ]);

    // Compute active loan metrics
    let totalActiveReceivables = 0;
    let overdueCount = 0;

    const loansWithStatus = activeLoans.map((loan) => {
      const status = computeLoanStatus(
        loan.status,
        loan.paymentFrequency,
        loan.startDate,
        loan.payments
      );
      totalActiveReceivables += Number(loan.remainingBalance);
      if (status === "OVERDUE" || status === "DEFAULTED") overdueCount++;
      return { ...loan, status };
    });

    // Compute monthly payment totals
    let totalPaymentsThisMonth = 0;
    let interestIncomeThisMonth = 0;
    let principalIncomeThisMonth = 0;

    for (const pay of monthlyPayments) {
      const amount = Number(pay.amountPaid);
      totalPaymentsThisMonth += amount;
      if (pay.paymentType === "INTEREST") interestIncomeThisMonth += amount;
      else principalIncomeThisMonth += amount;
    }

    // Build monthly trend
    const monthlyData: Record<
      string,
      { total: number; interest: number; principal: number }
    > = {};
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyData[key] = { total: 0, interest: 0, principal: 0 };
    }

    for (const p of monthlyPaymentAgg) {
      const d = new Date(p.paymentDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyData[key]) {
        const amount = Number(p.amountPaid);
        monthlyData[key].total += amount;
        if (p.paymentType === "INTEREST") monthlyData[key].interest += amount;
        else monthlyData[key].principal += amount;
      }
    }

    const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      label: new Date(month + "-01").toLocaleDateString("id-ID", {
        month: "short",
        year: "numeric",
      }),
      ...data,
    }));

    const collectionTarget =
      totalActiveReceivables > 0
        ? Math.round(
            (totalPaymentsThisMonth /
              (totalPaymentsThisMonth + totalActiveReceivables)) *
              100
          )
        : 100;

    return {
      totalActiveReceivables,
      totalBorrowers: borrowerCount,
      totalPaymentsThisMonth,
      interestIncomeThisMonth,
      principalIncomeThisMonth,
      overdueLoans: overdueCount,
      collectionTarget,
      recentActivities: recentPayments.map((p) => ({
        ...p,
        amountPaid: Number(p.amountPaid),
      })),
      monthlyTrend,
      distribution: {
        all: allLoansCount,
        active: activeLoans.length,
        completed: completedLoansCount,
        activePercentage:
          allLoansCount > 0
            ? Math.round((activeLoans.length / allLoansCount) * 100)
            : 0,
      },
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw new Error("Failed to load dashboard data");
  }
}

/** Cached version of getDashboardStats for use in server components */
export const getCachedDashboardStats = cached(
  getDashboardStats,
  ["dashboard-stats"],
  { revalidate: 60, tags: [CACHE_TAGS.DASHBOARD] }
);