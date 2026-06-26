"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Printer,
  Download,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  Filter,
  FileText,
  CircleDollarSign,
  BarChart3,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { formatCurrency, cn, formatDate } from "@/lib/utils";

type Transaction = {
  id: string;
  date: Date;
  description: string;
  borrowerName: string;
  debit: number;
  kredit: number;
  type: "LOAN" | "PAYMENT";
};

type ReportData = {
  summary: {
    totalPencairan: number;
    totalMasuk: number;
    saldoBerjalan: number;
  };
  transactions: Transaction[];
};

export default function ReportClient({ reportData }: { reportData: ReportData }) {
  const [filterType, setFilterType] = useState<"ALL" | "LOAN" | "PAYMENT">("ALL");
  const [filterPeriod, setFilterPeriod] = useState<"ALL" | "THIS_MONTH" | "THIS_YEAR">("ALL");

  const { summary, transactions } = reportData;

  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Filter by type
    if (filterType === "LOAN") filtered = filtered.filter((t) => t.type === "LOAN");
    if (filterType === "PAYMENT") filtered = filtered.filter((t) => t.type === "PAYMENT");

    // Filter by period
    const now = new Date();
    if (filterPeriod === "THIS_MONTH") {
      filtered = filtered.filter((t) => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
    }
    if (filterPeriod === "THIS_YEAR") {
      filtered = filtered.filter((t) => new Date(t.date).getFullYear() === now.getFullYear());
    }

    return filtered;
  }, [transactions, filterType, filterPeriod]);

  const totalDebit = filteredTransactions.reduce((s, t) => s + t.debit, 0);
  const totalKredit = filteredTransactions.reduce((s, t) => s + t.kredit, 0);

  const saldoPositif = summary.saldoBerjalan >= 0;

  return (
    <div className="space-y-6 print:p-0">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 -mt-2 md:mt-0 mb-2 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight">
            Laporan Keuangan
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm hidden md:block">
            Ringkasan arus kas dan transaksi pinjaman secara keseluruhan.
          </p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => window.print()}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-lg shadow-blue-600/10 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak PDF</span>
          </button>
          <a
            href="/api/backup"
            className="flex-1 md:flex-none flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm bg-emerald-500/10 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-500/20 transition-all active:scale-95 shadow-lg shadow-emerald-500/5"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Excel</span>
          </a>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6 print:hidden">
        {/* Total Pencairan */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-4 md:p-6 flex flex-col gap-3 relative overflow-hidden"
        >
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
            <ArrowUpCircle className="w-5 h-5 md:w-6 md:h-6 text-rose-500" />
          </div>
          <div>
            <p className="text-[9px] md:text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">
              Total Pencairan
            </p>
            <p className="text-sm md:text-2xl font-black text-gray-800 dark:text-gray-100 truncate">
              {formatCurrency(summary.totalPencairan).replace(",00", "")}
            </p>
            <p className="text-[9px] text-rose-600 mt-0.5 font-bold uppercase tracking-tighter">Kas Keluar</p>
          </div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-rose-500/5 blur-2xl rounded-full" />
        </motion.div>

        {/* Total Setoran */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-4 md:p-6 flex flex-col gap-3 relative overflow-hidden"
        >
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <ArrowDownCircle className="w-5 h-5 md:w-6 md:h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-[9px] md:text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">
              Total Setoran
            </p>
            <p className="text-sm md:text-2xl font-black text-gray-800 dark:text-gray-100 truncate">
              {formatCurrency(summary.totalMasuk).replace(",00", "")}
            </p>
            <p className="text-[9px] text-emerald-600 mt-0.5 font-bold uppercase tracking-tighter">Kas Masuk</p>
          </div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-emerald-500/5 blur-2xl rounded-full" />
        </motion.div>

        {/* Saldo Berjalan */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4 md:p-6 flex flex-col gap-3 relative overflow-hidden col-span-2 md:col-span-1"
        >
          <div
            className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center border ${
              saldoPositif ? "bg-blue-500/10 border-blue-500/20" : "bg-amber-500/10 border-amber-500/20"
            }`}
          >
            <Wallet
              className={`w-5 h-5 md:w-6 md:h-6 ${saldoPositif ? "text-blue-600" : "text-amber-500"}`}
            />
          </div>
          <div>
            <p className="text-[9px] md:text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">
              Saldo Berjalan
            </p>
            <div className="flex items-end justify-between">
              <p
                className={`text-sm md:text-2xl font-black ${
                  saldoPositif ? "text-blue-600" : "text-amber-500"
                }`}
              >
                {formatCurrency(summary.saldoBerjalan).replace(",00", "")}
              </p>
              <div className="flex items-center gap-1 mb-1">
                {saldoPositif ? (
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                ) : (
                  <TrendingDown className="w-3 h-3 text-rose-500" />
                )}
                <p
                  className={`text-[9px] font-black uppercase ${saldoPositif ? "text-emerald-600" : "text-rose-600"}`}
                >
                  {saldoPositif ? "Surplus" : "Defisit"}
                </p>
              </div>
            </div>
          </div>
          <div className={`absolute -bottom-2 -right-2 w-12 h-12 ${saldoPositif ? "bg-blue-500/5" : "bg-amber-500/5"} blur-2xl rounded-full`} />
        </motion.div>
      </div>

      {/* ── Filters ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4 flex flex-wrap gap-3 items-end print:hidden"
      >
        {/* Period Filter */}
        <div className="flex-1 min-w-[160px]">
          <label htmlFor="filter-period" className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1.5 block flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Periode
          </label>
          <div className="relative">
            <select
              id="filter-period"
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value as typeof filterPeriod)}
              className="w-full glass-input text-sm appearance-none pr-8 cursor-pointer"
            >
              <option value="ALL">Semua Waktu</option>
              <option value="THIS_MONTH">Bulan Ini</option>
              <option value="THIS_YEAR">Tahun Ini</option>
            </select>
            <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Type Filter */}
        <div className="flex-1 min-w-[160px]">
          <label htmlFor="filter-type" className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1.5 block flex items-center gap-1">
            <Filter className="w-3 h-3" /> Jenis Transaksi
          </label>
          <div className="relative">
            <select
              id="filter-type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as typeof filterType)}
              className="w-full glass-input text-sm appearance-none pr-8 cursor-pointer"
            >
              <option value="ALL">Semua Transaksi</option>
              <option value="LOAN">Pencairan Pinjaman</option>
              <option value="PAYMENT">Penerimaan Setoran</option>
            </select>
            <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Result Count */}
        <div className="flex items-end pb-0.5">
          <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
            <span className="font-bold text-gray-800 dark:text-gray-100">{filteredTransactions.length}</span> transaksi ditemukan
          </span>
        </div>
      </motion.div>

      {/* ── Print Header (only visible on print) ── */}
      <div className="hidden print:block glass-card p-8 mb-4">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">LAPORAN KAS PINJAMAN</h1>
            <p className="text-gray-600 text-sm">
              Dicetak pada: {formatDate(new Date())}
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold text-black">Kelola Pinjaman System</p>
            <p className="text-sm text-gray-600">Laporan Arus Kas Keseluruhan</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase mb-1">Total Pencairan</p>
            <p className="text-lg font-bold">{formatCurrency(summary.totalPencairan)}</p>
          </div>
          <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase mb-1">Total Setoran</p>
            <p className="text-lg font-bold">{formatCurrency(summary.totalMasuk)}</p>
          </div>
          <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase mb-1">Saldo Berjalan</p>
            <p className="text-lg font-bold">{formatCurrency(summary.saldoBerjalan)}</p>
          </div>
        </div>
      </div>

      {/* ── Transaction Table (Desktop) & Cards (Mobile) ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card overflow-hidden"
      >
        {/* Table Header Label */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2 print:hidden">
          <FileText className="w-4 h-4 text-blue-600" />
          <span className="font-semibold text-sm">Riwayat Transaksi</span>
          {filterType !== "ALL" || filterPeriod !== "ALL" ? (
            <span className="ml-auto text-xs text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
              Filter Aktif
            </span>
          ) : null}
        </div>

        {/* ── DESKTOP: Traditional Table ── */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Tanggal</th>
                <th className="px-5 py-3.5">Deskripsi</th>
                <th className="px-5 py-3.5">Nasabah</th>
                <th className="px-5 py-3.5 text-right">
                  <span className="flex items-center justify-end gap-1">
                    <ArrowDownCircle className="w-3.5 h-3.5 text-emerald-500" />
                    Masuk
                  </span>
                </th>
                <th className="px-5 py-3.5 text-right">
                  <span className="flex items-center justify-end gap-1">
                    <ArrowUpCircle className="w-3.5 h-3.5 text-rose-500" />
                    Keluar
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
              <AnimatePresence>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <EmptyState icon={BarChart3} title="Tidak Ada Transaksi" description="Tidak ada transaksi untuk periode ini." />
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((t, i) => (
                    <motion.tr
                      key={t.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group"
                    >
                      <td className="px-5 py-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(t.date)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full flex-shrink-0 ${
                              t.type === "PAYMENT" ? "bg-emerald-400" : "bg-rose-400"
                            }`}
                          />
                          <span className="font-medium">{t.description}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300">{t.borrowerName}</td>
                      <td className="px-5 py-4 text-right font-bold text-emerald-500">
                        {t.debit > 0 ? formatCurrency(t.debit) : (
                          <span className="text-gray-400 dark:text-gray-500 font-normal">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-rose-500">
                        {t.kredit > 0 ? formatCurrency(t.kredit) : (
                          <span className="text-gray-400 dark:text-gray-500 font-normal">—</span>
                        )}
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
            {filteredTransactions.length > 0 && (
              <tfoot className="bg-gray-50 dark:bg-gray-800/50 font-bold text-sm border-t border-gray-200 dark:border-gray-700">
                <tr>
                  <td colSpan={3} className="px-5 py-4 text-right text-gray-500 dark:text-gray-400 uppercase text-xs tracking-wider">
                    Total ({filteredTransactions.length} transaksi)
                  </td>
                  <td className="px-5 py-4 text-right text-emerald-500">
                    {formatCurrency(totalDebit)}
                  </td>
                  <td className="px-5 py-4 text-right text-rose-500">
                    {formatCurrency(totalKredit)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* ── MOBILE: Card View ── */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-700">
          {filteredTransactions.length === 0 ? (
            <EmptyState icon={BarChart3} title="Tidak Ada Transaksi" description="Tidak ada transaksi untuk periode ini." />
          ) : (
            <>
              <AnimatePresence>
                {filteredTransactions.map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="px-4 py-5 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0"
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* Left: Icon + Info */}
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 border shadow-sm ${
                            t.type === "PAYMENT"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                              : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                          }`}
                        >
                          {t.type === "PAYMENT" ? (
                            <ArrowDownCircle className="w-5 h-5" />
                          ) : (
                            <ArrowUpCircle className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-black text-sm text-gray-800 dark:text-gray-100 leading-tight truncate uppercase tracking-tight">
                            {t.description}
                          </p>
                          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-tighter flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                            {t.borrowerName}
                          </p>
                          <p className="text-[9px] text-gray-400 dark:text-gray-500 mt-1 font-black uppercase tracking-widest">
                            {formatDate(t.date)}
                          </p>
                        </div>
                      </div>

                      {/* Right: Amount */}
                      <div className="text-right flex-shrink-0 bg-gray-50/50 dark:bg-gray-800/30 p-2 rounded-xl border border-gray-100 dark:border-gray-700 min-w-[100px]">
                        <p className="text-[8px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest mb-0.5">Nominal</p>
                        <p className={cn(
                          "font-black text-sm",
                          t.debit > 0 ? "text-emerald-500" : "text-rose-500"
                        )}>
                          {t.debit > 0 ? "+" : "-"}{formatCurrency(t.debit > 0 ? t.debit : t.kredit).replace(",00", "")}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Mobile Total Footer */}
              <div className="px-4 py-4 bg-gray-50 dark:bg-gray-800/50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">
                    Total Masuk
                  </span>
                  <span className="font-bold text-emerald-500 text-sm">
                    {formatCurrency(totalDebit)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">
                    Total Keluar
                  </span>
                  <span className="font-bold text-rose-500 text-sm">
                    {formatCurrency(totalKredit)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* ── Print Footer ── */}
      <div className="hidden print:flex justify-between items-end mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400 italic">
          * Dokumen ini dihasilkan secara otomatis oleh sistem Kelola Pinjaman.
        </p>
        <div className="text-center min-w-[200px]">
          <p className="text-sm mb-16">Manajer Keuangan,</p>
          <div className="w-40 h-[1px] bg-gray-400 dark:bg-gray-600 mx-auto mb-2" />
          <p className="font-bold text-sm">( ............................ )</p>
        </div>
      </div>
    </div>
  );
}
