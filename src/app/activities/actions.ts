"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getActivities(filters?: { startDate?: string; endDate?: string }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");
    const where: Prisma.ActivityLogWhereInput = {};

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        (where.createdAt as Record<string, Date>).gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        const end = new Date(filters.endDate);
        end.setHours(23, 59, 59, 999);
        (where.createdAt as Record<string, Date>).lte = end;
      }
    }

    const logs = await prisma.activityLog.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 100, // Ambil 100 aktivitas terakhir
    });

    return logs.map(log => ({
      id: log.id,
      date: log.createdAt,
      type: `${log.modelType}_${log.action}`,
      title: getActionTitle(log.action, log.modelType),
      description: log.description,
      user: log.user?.name || "Admin",
      action: log.action,
      modelType: log.modelType
    }));
  } catch (error) {
    console.error("Error fetching activities:", error);
    throw new Error("Failed to load activities");
  }
}

function getActionTitle(action: string, model: string) {
  const modelMap: Record<string, string> = {
    BORROWER: "Nasabah",
    LOAN: "Pinjaman",
    PAYMENT: "Setoran",
  };

  const actionMap: Record<string, string> = {
    CREATE: "Penambahan",
    UPDATE: "Pembaruan",
    DELETE: "Penghapusan",
  };

  return `${actionMap[action] || action} ${modelMap[model] || model}`;
}

export async function clearOldLogs() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthorized");

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const result = await prisma.activityLog.deleteMany({
      where: {
        createdAt: {
          lt: oneMonthAgo
        }
      }
    });

    return { success: true, count: result.count };
  } catch (error) {
    console.error("Error clearing logs:", error);
    return { success: false, error: "Failed to clear logs" };
  }
}
