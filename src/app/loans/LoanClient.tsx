"use client";

import { useState, useRef } from "react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Banknote,
  FileText,
  Trash2,
  AlertTriangle,
  TrendingUp,
  BarChart3,
  CalendarDays,
  ScrollText,
  Briefcase,
  ChevronDown,
  Filter
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { formatCurrency, cn, formatDate } from "@/lib/utils";
import PaymentModal from "@/components/PaymentModal";
import { deleteLoan } from "./actions";
import EmptyState from "@/components/EmptyState";
import type { PaymentInfo } from "@/types";

interface Loan {
  id: string;
  amount: number;
  remainingBalance: number;
  totalToPay: number;
  loanType: string;
  interestValue: number;
  status: string;
  startDate: Date | string;
  borrower: { name: string };
  totalInterestPaid?: number;
}

const statusBadgeColors: Record<string, string> = {
  blue: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-400 border border-blue-500/20",
  emerald: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20",
  rose: "bg-rose-500/10 dark:bg-rose-500/20 text-rose-400 border border-rose-500/20",
  amber: "bg-amber-500/10 dark:bg-amber-500/20 text-amber-400 border border-amber-500/20",
};

const statIconColors: Record<string, string> = {
  blue: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-400",
  emerald: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-400",
  rose: "bg-rose-500/10 dark:bg-rose-500/20 text-rose-400",
  purple: "bg-purple-500/10 dark:bg-purple-500/20 text-purple-400",
};

const statusConfig = {
  ACTIVE: { icon: Clock, color: "blue", label: "Aktif" },
  COMPLETED: { icon: CheckCircle2, color: "emerald", label: "Lunas" },
  DEFAULTED: { icon: AlertCircle, color: "rose", label: "Macet" },
  OVERDUE: { icon: AlertTriangle, color: "amber", label: "Terlambat" },
};

export default function LoanClient({ initialData }: { initialData: { loans: Loan[]; nextCursor: string | null } }) {
  const [loans, setLoans] = useState(initialData.loans);
  const [cursor, setCursor] = useState(initialData.nextCursor);
  const [loading, setLoading] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<PaymentInfo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [loanToDelete, setLoanToDelete] = useState<Loan | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [typeFilter, setTypeFilter] = useState("Semua Tipe");
  const [sortBy, setSortBy] = useState("Terbaru");
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useKeyboardShortcuts({
    'ctrl+n': () => router.push('/loans/create'),
    'ctrl+f': () => searchRef.current?.focus(),
  });

  const handleLoadMore = async () => {
    setLoading(true);
    const { getLoans } = await import("./actions");
    const result = await getLoans(cursor!);
    setLoans(prev => [...prev, ...result.loans]);
    setCursor(result.nextCursor);
    setLoading(false);
  };

  const openPaymentModal = (loan: Loan) => {
    setSelectedLoan({
      id: loan.id,
      borrowerName: loan.borrower.name,
      remainingBalance: Number(loan.remainingBalance),
      loanType: loan.loanType,
      interestValue: Number(loan.interestValue),
    });
    setIsModalOpen(true);
  };

  const openDeleteConfirm = (loan: Loan) => {
    setLoanToDelete(loan);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!loanToDelete) return;
    setIsDeleting(true);
    const toastId = toast.loading("Menghapus pinjaman...");
    const res = await deleteLoan(loanToDelete.id);
    
    if (res.success) {
      toast.success("Pinjaman berhasil dihapus", { id: toastId });
      setDeleteModalOpen(false);
    } else {
      toast.error(res.error || "Gagal menghapus pinjaman", { id: toastId });
    }
    setIsDeleting(false);
  };

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = loan.borrower.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "Semua Status" || 
      (statusFilter === "Aktif" && loan.status === "ACTIVE") ||
      (statusFilter === "Lunas" && loan.status === "COMPLETED") ||
      (statusFilter === "Terlambat" && (loan.status === "OVERDUE" || loan.status === "DEFAULTED"));
    const matchesType = typeFilter === "Semua Tipe" ||
      (typeFilter === "Angsuran Tetap" && loan.loanType === "FIXED") ||
      (typeFilter === "Bunga Berkala" && loan.loanType === "PERIODIC");
    
    return matchesSearch && matchesStatus && matchesType;
  }).sort((a, b) => {
    if (sortBy === "Terlama") return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
    if (sortBy === "Nominal Tertinggi") return Number(b.amount) - Number(a.amount);
    if (sortBy === "Nominal Terendah") return Number(a.amount) - Number(b.amount);
    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
  });

  const stats = {
    activeValue: loans.filter(l => l.status === 'ACTIVE').reduce((sum, l) => sum + Number(l.remainingBalance), 0),
    overdueCount: loans.filter(l => l.status === 'OVERDUE' || l.status === 'DEFAULTED').length,
    interestIncome: loans.reduce((sum, l) => sum + (l.totalInterestPaid || 0), 0),
    totalLoans: loans.length
  };

  return (
    <div className="space-y-8">
      <AnimatePresence>
        {deleteModalOpen && loanToDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
              onClick={() => !isDeleting && setDeleteModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-md glass-card p-6 md:p-8 relative pointer-events-auto text-center space-y-6">
                <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto border border-rose-500/30">
                  <AlertTriangle className="w-10 h-10 text-rose-500" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Hapus Pinjaman?</h4>
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
                    Data pinjaman atas nama <strong className="text-gray-900 dark:text-gray-100">{loanToDelete.borrower.name}</strong> akan dihapus selamanya beserta riwayat pembayarannya.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-8">
                  <button 
                    onClick={() => setDeleteModalOpen(false)}
                    disabled={isDeleting}
                    className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleConfirmDelete}
                    disabled={isDeleting}
                    className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isDeleting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-5 h-5" />
                    )}
                    Ya, Hapus
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      <PaymentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        loan={selectedLoan} 
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 -mt-2 md:mt-0 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-500/5 flex-shrink-0">
            <Briefcase className="w-5 h-5 md:w-7 md:h-7 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight">Manajemen Pinjaman</h1>
            <p className="hidden md:block text-gray-500 dark:text-gray-400 text-sm mt-1">Kelola data kontrak, pantau angsuran, dan audit transaksi nasabah.</p>
          </div>
        </div>
        
        {/* FAB on mobile, regular button on desktop */}
        <div className="hidden md:flex gap-3">
          <a href="/api/backup" className="btn-primary items-center justify-center gap-2 py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20 text-white font-bold rounded-lg inline-flex">
            Download Excel
          </a>
          <Link href="/loans/create" className="btn-primary group py-3.5 px-6 shadow-xl shadow-blue-500/20 items-center gap-3 inline-flex">
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
            <span className="font-bold">Terbitkan Pinjaman Baru</span>
          </Link>
        </div>
      </div>

      {/* Mobile Floating Action Button - Optimized Position */}
      <Link 
        href="/loans/create" 
          className="md:hidden fixed right-6 bottom-24 z-[60] w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-500/40 border border-blue-300 active:scale-90 transition-transform ring-4 ring-gray-200 dark:ring-gray-700"
      >
        <Plus className="w-7 h-7" />
      </Link>

      {/* Professional Stats Overview - Better Balance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: "Sisa Pokok", value: stats.activeValue, icon: Banknote, color: "blue" },
          { label: "Bunga", value: stats.interestIncome, icon: TrendingUp, color: "emerald" },
          { label: "Macet", value: stats.overdueCount, icon: AlertTriangle, color: "rose" },
          { label: "Kontrak", value: stats.totalLoans, icon: BarChart3, color: "purple" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-3 md:p-5 flex flex-col gap-2 shadow-sm"
          >
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg ${statIconColors[stat.color]} flex items-center justify-center`}>
              <stat.icon className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div>
              <p className="text-[9px] text-gray-500 dark:text-gray-400 uppercase font-black tracking-widest">{stat.label}</p>
              <p className="text-sm md:text-lg font-black text-gray-900 dark:text-gray-100 truncate">
                {stat.label === "Kontrak" || stat.label === "Macet"
                  ? stat.value 
                  : formatCurrency(stat.value).replace(",00", "")}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6">
           {/* Mobile Filter Toggle */}
           <button 
              onClick={() => setShowMobileFilter(!showMobileFilter)}
             className="w-full lg:hidden flex items-center justify-between p-4 glass-card shadow-lg"
           >
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                 <Filter className="w-4 h-4 text-blue-400" />
               </div>
               <div className="text-left">
                 <p className="text-xs font-bold text-gray-900 dark:text-gray-100">Cari & Filter</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">{searchTerm || statusFilter}</p>
               </div>
             </div>
              <ChevronDown className={cn("w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform", showMobileFilter && "rotate-180")} />
           </button>

           <div className={cn(
             "glass-card p-6 lg:block",
             !showMobileFilter && "hidden"
           )}>
               <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Filter</h3>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-400" />
                  <input 
                    ref={searchRef}
                    type="text" 
                    placeholder="Cari nasabah..." 
                    className="w-full glass-input text-sm pl-10" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold ml-1">Status</p>
                  <select 
                    className="w-full glass-input text-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option>Semua Status</option>
                    <option>Aktif</option>
                    <option>Lunas</option>
                    <option>Terlambat</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold ml-1">Tipe Pinjaman</p>
                  <select 
                    className="w-full glass-input text-sm"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option>Semua Tipe</option>
                    <option>Angsuran Tetap</option>
                    <option>Bunga Berkala</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold ml-1">Urutkan</p>
                  <select 
                    className="w-full glass-input text-sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option>Terbaru</option>
                    <option>Terlama</option>
                    <option>Nominal Tertinggi</option>
                    <option>Nominal Terendah</option>
                  </select>
                </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          {filteredLoans.length === 0 ? (
            <EmptyState icon={FileText} title="Pinjaman Tidak Ditemukan" description="Tidak ada pinjaman yang cocok dengan filter." />
          ) : (
            filteredLoans.map((loan, i) => {
              const config = statusConfig[loan.status as keyof typeof statusConfig] || statusConfig.ACTIVE;
              const totalToPay = Number(loan.totalToPay) || 1;
              const progress = ((totalToPay - Number(loan.remainingBalance)) / totalToPay) * 100;

              return (
                <motion.div
                  key={loan.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 group hover:border-gray-300 transition-all flex flex-col gap-6"
                >
                    <div className="flex justify-between items-start gap-4">
                      <div className="min-w-0">
                        <h4 className="text-lg md:text-xl font-bold truncate text-gray-900 dark:text-gray-100 uppercase tracking-tight">{loan.borrower?.name || "Nasabah"}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <CalendarDays className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                          <p className="text-[10px] md:text-sm text-gray-500 dark:text-gray-400 font-medium">
                            {loan.startDate ? formatDate(loan.startDate) : '-'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-row md:flex-col items-center md:items-end gap-2 shrink-0">
                        {loan.loanType === 'PERIODIC' && (
                          <div className="px-2 py-1 rounded-lg text-[9px] font-black bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-widest">
                            Berkala
                          </div>
                        )}
                        <div className={cn(
                          "px-3 py-1 rounded-lg text-[10px] font-black flex items-center gap-1.5 shadow-sm uppercase tracking-wider",
                          statusBadgeColors[config.color]
                        )}>
                          {loan.status === 'OVERDUE' && (
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
                            </span>
                          )}
                          <config.icon className="w-3 h-3" />
                          {config.label}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4">
                      <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                        <p className="text-[8px] md:text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-widest mb-1">Pokok</p>
                        <p className="text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-100">{formatCurrency(Number(loan.amount)).replace(",00", "")}</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                        <p className="text-[8px] md:text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-widest mb-1">
                          {loan.loanType === 'PERIODIC' ? 'Bunga / Per' : 'Bunga Total'}
                        </p>
                        <p className="text-xs md:text-sm font-semibold text-gray-800 dark:text-gray-100">{formatCurrency(Number(loan.interestValue)).replace(",00", "")}</p>
                      </div>
                      <div className="bg-blue-500/5 p-3 rounded-xl border border-blue-500/10">
                        <p className="text-[8px] md:text-[10px] text-blue-400 uppercase font-bold tracking-widest mb-1">Sisa Hutang</p>
                        <p className="text-xs md:text-sm font-black text-blue-400">{formatCurrency(Number(loan.remainingBalance)).replace(",00", "")}</p>
                      </div>
                      <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10">
                        <p className="text-[8px] md:text-[10px] text-emerald-400 uppercase font-bold tracking-widest mb-1">
                          {loan.loanType === 'PERIODIC' ? 'Total Bayar' : 'Progres'}
                        </p>
                        {loan.loanType === 'PERIODIC' ? (
                          <p className="text-xs md:text-sm font-bold text-emerald-400">{formatCurrency(Number(loan.amount) + (loan.totalInterestPaid || 0)).replace(",00", "")}</p>
                        ) : (
                          <div className="mt-2 w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden border border-gray-100 dark:border-gray-700">
                            <div 
                              className="h-full bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                  <div className="flex flex-row items-stretch gap-2 w-full md:w-auto">
                    <Link 
                      href={`/loans/${loan.id}`}
                      className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 text-sm font-bold text-gray-700 dark:text-gray-200 transition-all"
                    >
                      <FileText className="w-4 h-4 text-blue-500" />
                      Detail
                    </Link>
                    <button 
                      onClick={() => openPaymentModal(loan)}
                      className="flex-[2] md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                    >
                      <Banknote className="w-4 h-4" />
                      Bayar
                    </button>
                    <button 
                      onClick={() => openDeleteConfirm(loan)}
                      disabled={loan.status === 'COMPLETED'}
                      title={loan.status === 'COMPLETED' ? "Pinjaman yang sudah lunas tidak dapat dihapus" : "Hapus Pinjaman"}
                      className={cn(
                        "flex-none p-3 rounded-xl transition-all",
                        loan.status === 'COMPLETED'
                          ? "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-50"
                          : "bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-500"
                      )}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
          {cursor && filteredLoans.length > 0 && (
            <div className="text-center py-4">
              <button onClick={handleLoadMore} disabled={loading}
                className="px-6 py-3 rounded-xl font-bold text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 transition-all active:scale-95 disabled:opacity-50">
                {loading ? "Memuat..." : "Muat Lebih Banyak"}
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
