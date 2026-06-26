"use client";

import { useState, Suspense } from "react";
import { 
  Users, 
  ArrowUpRight, 
  DollarSign, 
  Calendar, 
  Target,
  Download,
  TrendingUp,
  X,
  Filter
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { DashboardStats, RecentPayment } from "@/types";

const Charts = dynamic(() => import("./Charts"), { ssr: false });

export default function DashboardClient({ stats }: { stats: DashboardStats }) {
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupFilters, setBackupFilters] = useState({ startDate: "", endDate: "", status: "" });

  const backupUrl = `/api/backup?${new URLSearchParams(
    Object.fromEntries(
      Object.entries(backupFilters).filter(([, v]) => v !== "")
    )
  ).toString()}`;

  const statusOptions = ["", "ACTIVE", "COMPLETED", "OVERDUE"];

  const statCards = [
    { 
      label: "Total Piutang Aktif", 
      value: stats.totalActiveReceivables, 
      trend: "Real-time", 
      isPositive: true, 
      isCurrency: true,
      icon: DollarSign,
      color: "blue"
    },
    { 
      label: "Total Nasabah", 
      value: stats.totalBorrowers, 
      trend: "Real-time", 
      isPositive: true, 
      isCurrency: false,
      icon: Users,
      color: "indigo"
    },
    { 
      label: "Setoran Bulan Ini", 
      value: stats.totalPaymentsThisMonth, 
      trend: "Real-time", 
      isPositive: true, 
      isCurrency: true,
      icon: Calendar,
      color: "emerald"
    },
    { 
      label: "Pendapatan Bunga", 
      value: stats.interestIncomeThisMonth, 
      trend: "Bulan Ini", 
      isPositive: true, 
      isCurrency: true,
      icon: Target,
      color: "amber"
    },
  ];

  const cardColorClasses: Record<string, { icon: string; glow: string }> = {
    blue: { icon: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-500", glow: "bg-blue-500/5 dark:bg-blue-500/10" },
    indigo: { icon: "bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500", glow: "bg-indigo-500/5 dark:bg-indigo-500/10" },
    emerald: { icon: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500", glow: "bg-emerald-500/5 dark:bg-emerald-500/10" },
    amber: { icon: "bg-amber-500/10 dark:bg-amber-500/20 text-amber-500", glow: "bg-amber-500/5 dark:bg-amber-500/10" },
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 -mt-2 md:mt-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight">Ringkasan Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 hidden md:block">Selamat datang kembali! Berikut adalah ringkasan performa nyata dari database.</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowBackupModal(!showBackupModal)}
            className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white border border-emerald-500/20 transition-all shadow-lg shadow-emerald-500/5 w-full md:w-auto active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            Backup Data
            <Filter className="w-3 h-3 opacity-60" />
          </button>

          {showBackupModal && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowBackupModal(false)} />
              <div className="absolute right-0 top-full mt-2 z-50 w-72 glass-card p-5 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100">Filter Backup</h4>
                  <button onClick={() => setShowBackupModal(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Dari Tanggal</label>
                    <input
                      type="date"
                      value={backupFilters.startDate}
                      onChange={(e) => setBackupFilters(f => ({ ...f, startDate: e.target.value }))}
                      className="w-full glass-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Sampai Tanggal</label>
                    <input
                      type="date"
                      value={backupFilters.endDate}
                      onChange={(e) => setBackupFilters(f => ({ ...f, endDate: e.target.value }))}
                      className="w-full glass-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Status Pinjaman</label>
                    <select
                      value={backupFilters.status}
                      onChange={(e) => setBackupFilters(f => ({ ...f, status: e.target.value }))}
                      className="w-full glass-input text-sm"
                    >
                      <option value="">Semua Status</option>
                      <option value="ACTIVE">Aktif</option>
                      <option value="COMPLETED">Lunas</option>
                      <option value="OVERDUE">Terlambat</option>
                    </select>
                  </div>
                </div>
                <a
                  href={backupUrl}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-bold text-sm bg-emerald-500 hover:bg-emerald-600 text-white transition-all active:scale-95"
                  onClick={() => setShowBackupModal(false)}
                >
                  <Download className="w-4 h-4" />
                  Download Backup
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {statCards.map((stat, i) => (
          <div
            key={stat.label}
            style={{ animationDelay: `${i * 0.1}s` }}
            className="glass-card p-4 md:p-6 group relative overflow-hidden animate-fade-in-up"
          >
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl ${cardColorClasses[stat.color].icon} flex items-center justify-center`}>
                  <stat.icon className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                {stat.trend === "Real-time" && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                    </span>
                    <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest">Live</span>
                  </div>
                )}
              </div>
              
              <div>
                  <p className="text-[9px] md:text-xs text-gray-500 dark:text-gray-400 uppercase font-black tracking-widest leading-none mb-1">{stat.label}</p>
                <p className="text-sm md:text-2xl font-black text-gray-900 dark:text-gray-100 truncate">
                  {stat.isCurrency
                    ? formatCurrency(stat.value).replace(",00", "")
                    : stat.value.toLocaleString('id-ID')}
                </p>
              </div>
            </div>
            
            {/* Subtle card accent */}
            <div className={`absolute -bottom-2 -right-2 w-12 h-12 ${cardColorClasses[stat.color].glow} blur-2xl rounded-full`} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-8">
          <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Aktivitas Terkini</h2>
            <Link href="/activities" className="text-blue-500 text-sm hover:underline font-bold">Lihat Semua</Link>
          </div>
          <div className="space-y-6">
            {stats.recentActivities.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">Belum ada aktivitas setoran.</p>
            ) : (
              stats.recentActivities.map((activity: RecentPayment) => (
                  <div key={activity.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold uppercase">
                      {activity.loan.borrower.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-200">
                        {activity.paymentType === 'INTEREST' ? 'Bunga' : 'Setoran'}: {activity.loan.borrower.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {activity.paymentType === 'INTEREST' ? 'Pembayaran bunga berkala' : `Mencatat setoran senilai ${formatCurrency(Number(activity.amountPaid))}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn("font-bold", activity.paymentType === 'INTEREST' ? "text-amber-600" : "text-emerald-600")}>
                      {formatCurrency(Number(activity.amountPaid))}
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase">
                      {activity.paymentMethod}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

          <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-gray-100">Distribusi Status</h2>
          <div className="h-64 flex items-center justify-center">
            <Suspense fallback={<div className="h-64 flex items-center justify-center animate-pulse bg-gray-50 dark:bg-gray-800/50">Memuat grafik...</div>}>
              <Charts type="distribution" stats={stats} />
            </Suspense>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500" /> Pinjaman Aktif</span>
              <span className="font-bold">{stats.distribution.active}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500" /> Pinjaman Terlambat</span>
              <span className="font-bold text-amber-500">{stats.overdueLoans}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" /> Selesai / Lunas</span>
              <span className="font-bold">{stats.distribution.completed}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-8">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-indigo-500" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Tren Setoran 6 Bulan</h2>
        </div>
        <div className="h-72">
          <Charts type="trend" stats={stats} />
        </div>
      </div>
    </div>
  );
}
