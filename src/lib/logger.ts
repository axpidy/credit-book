import { prisma } from "./prisma";

export async function logActivity({
  action,
  modelType,
  description,
  payload,
  userId
}: {
  action: string;
  modelType: string;
  description: string;
  payload?: Record<string, unknown>;
  userId?: string;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        action,
        modelType,
        description,
        payload: payload ? JSON.stringify(payload) : null,
        userId: userId || null,
      },
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}
