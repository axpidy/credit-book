import { Suspense } from "react";
import type { Metadata } from "next";
import { CardSkeleton } from "@/components/Skeleton";
import DashboardClient from "./DashboardClient";
import { getDashboardStats } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard - KelolaKas",
  description: "Ringkasan statistik pinjaman, pembayaran, dan performa bisnis",
};

async function DashboardContent() {
  const stats = await getDashboardStats();
  return <DashboardClient stats={stats} />;
}

function DashboardFallback() {
  return (
    <div className="space-y-10">
      <div className="h-8 w-64 bg-gray-200 rounded-lg animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-8">
          <div className="h-6 w-40 bg-gray-200 rounded animate-pulse mb-6" />
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-200" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 bg-gray-200 rounded" />
                    <div className="h-3 w-24 bg-gray-100 rounded" />
                  </div>
                </div>
                <div className="space-y-1 text-right">
                  <div className="h-4 w-20 bg-gray-200 rounded ml-auto" />
                  <div className="h-3 w-12 bg-gray-100 rounded ml-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card p-8">
          <div className="h-6 w-36 bg-gray-200 rounded animate-pulse mb-6" />
          <div className="h-64 bg-gray-50 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}