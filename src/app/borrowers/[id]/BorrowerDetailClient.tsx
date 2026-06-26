"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Banknote,
  TrendingUp,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  History,
  Layers,
  Percent,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, cn, formatDate } from "@/lib/utils";

const statusConfig: Record<string, { icon: any; color: string; label: string }> = {
  ACTIVE: { icon: Clock, color: "blue", label: "Aktif" },
  COMPLETED: { icon: CheckCircle2, color: "emerald", label: "Lunas" },
  DEFAULTED: { icon: AlertCircle, color: "rose", label: "Macet" },
  OVERDUE: { icon: AlertCircle, color: "amber", label: "Terlambat" },
};

const riskConfig: Record<string, { label: string; color: string; icon: any }> = {
  CLEAN: { label: "Lunas / Bersih", color: "emerald", icon: ShieldCheck },
  ACTIVE: { label: "Aktif", color: "blue", icon: ShieldQuestion },
  OVERDUE: { label: "Macet / Overdue", color: "rose", icon: ShieldAlert },
};

const badgeClasses: Record<string, string> = {
  blue: "bg-blue-500/20 dark:bg-blue-500/30 text-blue-400 border-blue-500/30 dark:border-blue-500/40 shadow-blue-500/10",
  emerald: "bg-emerald-500/20 dark:bg-emerald-500/30 text-emerald-400 border-emerald-500/30 dark:border-emerald-500/40 shadow-emerald-500/10",
  rose: "bg-rose-500/20 dark:bg-rose-500/30 text-rose-400 border-rose-500/30 dark:border-rose-500/40 shadow-rose-500/10",
  amber: "bg-amber-500/20 dark:bg-amber-500/30 text-amber-400 border-amber-500/30 dark:border-amber-500/40 shadow-amber-500/10",
};

const riskBadgeColors: Record<string, string> = {
  emerald: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 border-emerald-500/20",
  blue: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 border-blue-500/20",
  rose: "bg-rose-500/10 dark:bg-rose-500/20 text-rose-500 border-rose-500/20",
};

const bgBlurClasses: Record<string, string> = {
  blue: "bg-blue-500/10 dark:bg-blue-500/20",
  emerald: "bg-emerald-500/10 dark:bg-emerald-500/20",
  rose: "bg-rose-500/10 dark:bg-rose-500/20",
  amber: "bg-amber-500/10 dark:bg-amber-500/20",
};

interface LoanPayment {
  id: string;
  paymentDate: Date | string;
  amountPaid: number;
  paymentMethod: string;
  paymentType: string;
}

interface BorrowerLoan {
  id: string;
  amount: number;
  remainingBalance: number;
  totalToPay: number;
  loanType: string;
  interestType: string;
  interestValue: number;
  status: string;
  paymentFrequency: string;
  duration: number;
  startDate: Date | string;
  overdue: boolean;
  disbursementMethod: string;
  description: string | null;
  payments: LoanPayment[];
}

interface BorrowerDetail {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: Date | string;
  totalLoansCount: number;
  activeLoanCount: number;
  totalRemainingBalance: number;
  totalTurnover: number;
  completedLoansCount: number;
  overdueLoansCount: number;
  loans: BorrowerLoan[];
  activeLoans: BorrowerLoan[];
}

export default function BorrowerDetailClient({ borrower }: { borrower: BorrowerDetail }) {
  const riskLabel = borrower.activeLoanCount > 0
    ? (borrower.overdueLoansCount > 0 ? "OVERDUE" : "ACTIVE")
    : "CLEAN";
  const risk = riskConfig[riskLabel] || riskConfig.CLEAN;

  const allPayments = borrower.loans
    .flatMap(loan => loan.payments.map(p => ({ ...p, loanId: loan.id, loanAmount: loan.amount })))
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());

  return (
    <div className="max-w-6xl mx-auto space-y-8 px-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/borrowers" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Detail Nasabah</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm md:text-base">Informasi lengkap data nasabah dan riwayat pinjaman.</p>
        </div>
      </div>

      {/* Borrower Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 md:p-8 space-y-6 relative overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-32 h-32 ${riskBadgeColors[risk.color].split(" ")[0]} blur-[50px] -z-10 rounded-bl-full`} />

        <div className="flex justify-between items-start border-b border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 font-black text-xl border border-blue-500/20 shadow-inner">
              {borrower.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{borrower.name}</h3>
              <div className="flex items-center gap-3 mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-blue-400" />{borrower.phone}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-400" />{borrower.address}</span>
              </div>
            </div>
          </div>
          <div className={cn(
            "px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 border shadow-lg",
            riskBadgeColors[risk.color]
          )}>
            <risk.icon className="w-4 h-4" />
            {risk.label}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Terdaftar Sejak</p>
            <p className="font-bold text-gray-800 dark:text-gray-100">{formatDate(borrower.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Layers className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Total Kontrak</p>
            <p className="font-bold text-gray-800 dark:text-gray-100">{borrower.totalLoansCount} Pinjaman</p>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto border border-blue-500/20">
            <Banknote className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Total Pinjaman</p>
          <p className="text-lg font-black text-gray-900 dark:text-gray-100">{formatCurrency(borrower.totalTurnover)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center mx-auto border border-rose-500/20">
            <TrendingUp className="w-5 h-5 text-rose-500" />
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Total Outstanding</p>
          <p className="text-lg font-black text-rose-500">{formatCurrency(borrower.totalRemainingBalance)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Total Turnover</p>
          <p className="text-lg font-black text-emerald-500">{formatCurrency(borrower.totalTurnover)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto border border-blue-500/20">
            <Clock className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Pinjaman Aktif</p>
          <p className="text-lg font-black text-blue-600">{borrower.activeLoanCount}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Lunas</p>
          <p className="text-lg font-black text-emerald-500">{borrower.completedLoansCount}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mx-auto border border-amber-500/20">
            <AlertCircle className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Terlambat</p>
          <p className="text-lg font-black text-amber-500">{borrower.overdueLoansCount}</p>
        </motion.div>
      </div>

      {/* Loan List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-4"
      >
        <h3 className="text-lg font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <Layers className="w-5 h-5 text-indigo-500" /> Daftar Pinjaman ({borrower.totalLoansCount})
        </h3>

        {borrower.loans.length === 0 ? (
          <div className="glass-card p-12 text-center space-y-4">
            <Banknote className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">Nasabah ini belum memiliki pinjaman.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {borrower.loans.map((loan, i) => {
              const config = statusConfig[loan.status] || statusConfig.ACTIVE;
              const progress = Number(loan.totalToPay) > 0
                ? ((Number(loan.totalToPay) - Number(loan.remainingBalance)) / Number(loan.totalToPay)) * 100
                : 0;

              return (
                <motion.div
                  key={loan.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-5 md:p-6 relative overflow-hidden group"
                >
                  <div className={`absolute top-0 right-0 w-24 h-24 ${bgBlurClasses[config.color]} blur-[40px] -z-10 rounded-bl-full`} />

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center border",
                        badgeClasses[config.color]
                      )}>
                        <config.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <p className="font-bold text-gray-900 dark:text-gray-100 text-lg">{formatCurrency(Number(loan.amount))}</p>
                          <span className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            badgeClasses[config.color]
                          )}>
                            {config.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Percent className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                            {loan.interestType === "PERCENTAGE" ? `${loan.interestValue}%` : formatCurrency(Number(loan.interestValue))}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                            {formatDate(loan.startDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right min-w-[120px]">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Sisa: <span className="font-bold text-rose-500">{formatCurrency(Number(loan.remainingBalance))}</span></p>
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                          {loan.paymentFrequency === "DAILY" ? "Harian" : loan.paymentFrequency === "WEEKLY" ? "Mingguan" : loan.paymentFrequency === "MONTHLY" ? "Bulanan" : "Sekaligus"}
                        </p>
                      </div>
                      <Link
                        href={`/loans/${loan.id}`}
                        className="p-3 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl text-blue-600 border border-blue-500/20 transition-all active:scale-90"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {loan.status !== "COMPLETED" && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="text-gray-500 dark:text-gray-400 font-medium">Progres Pembayaran</span>
                        <span className="font-bold text-blue-600">{progress.toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden border border-gray-100 dark:border-gray-700">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            loan.status === 'OVERDUE' ? "bg-amber-500" : "bg-blue-500"
                          )}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Payment History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6 md:p-8"
      >
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <History className="w-5 h-5 text-indigo-500" /> Riwayat Setoran Terbaru
        </h3>

        {allPayments.length === 0 ? (
          <div className="text-center p-8 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            <Clock className="w-8 h-8 mx-auto mb-3 opacity-30 text-gray-300 dark:text-gray-600" />
            <p>Belum ada riwayat setoran untuk nasabah ini.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {allPayments.slice(0, 20).map((payment, index) => (
              <div key={`${payment.loanId}-${index}`} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                    <TrendingUp className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 dark:text-gray-100">
                      {payment.paymentType === 'INTEREST' ? 'Setoran Bunga' : payment.paymentType === 'PRINCIPAL' ? 'Setoran Pokok' : 'Angsuran'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(payment.paymentDate)} • {payment.paymentMethod}
                      <Link href={`/loans/${payment.loanId}`} className="ml-2 text-blue-500 hover:underline font-medium">
                        Lihat pinjaman
                      </Link>
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn("font-bold text-lg", payment.paymentType === 'INTEREST' ? "text-amber-500" : "text-emerald-500")}>
                    +{formatCurrency(Number(payment.amountPaid))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
