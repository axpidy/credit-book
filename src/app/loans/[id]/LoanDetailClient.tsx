"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { 
  ArrowLeft, 
  User, 
  Banknote, 
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  History,
  TrendingUp,
  Layers,
  Percent,
  Calculator,
  DollarSign,
  FileText,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Save
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, cn, formatDate } from "@/lib/utils";
import PaymentModal from "@/components/PaymentModal";
import { toast } from "react-hot-toast";
import EmptyState from "@/components/EmptyState";
import { useRouter } from "next/navigation";
import type { LoanDetail, LoanPayment } from "@/types";
import { updatePayment, deletePayment, updateLoan } from "@/app/loans/actions";

const statusConfig = {
  ACTIVE: { icon: Clock, color: "blue", label: "Aktif" },
  COMPLETED: { icon: CheckCircle2, color: "emerald", label: "Lunas" },
  DEFAULTED: { icon: AlertCircle, color: "rose", label: "Macet" },
  OVERDUE: { icon: AlertCircle, color: "amber", label: "Terlambat" },
};

const bgBlurClasses: Record<string, string> = {
  blue: "bg-blue-500/10 dark:bg-blue-500/20",
  emerald: "bg-emerald-500/10 dark:bg-emerald-500/20",
  rose: "bg-rose-500/10 dark:bg-rose-500/20",
  amber: "bg-amber-500/10 dark:bg-amber-500/20",
};

const badgeClasses: Record<string, string> = {
  blue: "bg-blue-500/20 dark:bg-blue-500/30 text-blue-400 border-blue-500/30 dark:border-blue-500/40 shadow-blue-500/10",
  emerald: "bg-emerald-500/20 dark:bg-emerald-500/30 text-emerald-400 border-emerald-500/30 dark:border-emerald-500/40 shadow-emerald-500/10",
  rose: "bg-rose-500/20 dark:bg-rose-500/30 text-rose-400 border-rose-500/30 dark:border-rose-500/40 shadow-rose-500/10",
  amber: "bg-amber-500/20 dark:bg-amber-500/30 text-amber-400 border-amber-500/30 dark:border-amber-500/40 shadow-amber-500/10",
};

export default function LoanDetailClient({ loan }: { loan: LoanDetail }) {
  const config = statusConfig[loan.status as keyof typeof statusConfig] || statusConfig.ACTIVE;
  
  // Calculate Progress
  const totalToPayNum = Number(loan.totalToPay) || 1;
  const totalPaid = totalToPayNum - Number(loan.remainingBalance);
  const progressPercentage = (totalPaid / totalToPayNum) * 100;

  // Reconstruct calculation details
  let installments = 1;
  if (loan.paymentFrequency === "DAILY") installments = loan.duration;
  if (loan.paymentFrequency === "WEEKLY") installments = loan.duration;
  if (loan.paymentFrequency === "MONTHLY") installments = loan.duration;
  
  const installmentAmount = loan.loanType === 'PERIODIC' ? Number(loan.interestValue) : (Number(loan.totalToPay) / installments);

  const totalInterestPaid = loan.payments
    .filter((p: LoanPayment) => p.paymentType === 'INTEREST')
    .reduce((sum: number, p: LoanPayment) => sum + Number(p.amountPaid), 0);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<LoanPayment | null>(null);
  const [deletePaymentId, setDeletePaymentId] = useState<string | null>(null);
  const [isEditingLoan, setIsEditingLoan] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSavingLoan, setIsSavingLoan] = useState(false);
  const router = useRouter();

  useKeyboardShortcuts({
    'escape': () => {
      if (editingPayment) { setEditingPayment(null); return; }
      if (deletePaymentId) { setDeletePaymentId(null); return; }
      if (isEditingLoan) { setIsEditingLoan(false); return; }
      if (isPaymentModalOpen) { setIsPaymentModalOpen(false); return; }
    },
  });

  const handlePaymentSuccess = () => {
    setIsPaymentModalOpen(false);
    toast.success("Pembayaran berhasil dicatat!");
    router.refresh();
  };

  async function handleEditPayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingPayment) return;
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      amountPaid: Number(formData.get("amountPaid")),
      paymentDate: formData.get("paymentDate") as string,
      paymentMethod: formData.get("paymentMethod") as string,
    };
    const res = await updatePayment(editingPayment.id, data);
    if (res.success) {
      toast.success("Setoran berhasil diperbarui!");
      setEditingPayment(null);
      router.refresh();
    } else {
      toast.error(res.error || "Gagal memperbarui setoran");
    }
    setIsSaving(false);
  }

  async function handleDeletePayment() {
    if (!deletePaymentId) return;
    setIsDeleting(true);
    const res = await deletePayment(deletePaymentId);
    if (res.success) {
      toast.success("Setoran berhasil dihapus!");
      setDeletePaymentId(null);
      router.refresh();
    } else {
      toast.error(res.error || "Gagal menghapus setoran");
    }
    setIsDeleting(false);
  }

  async function handleEditLoan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSavingLoan(true);
    const formData = new FormData(e.currentTarget);
    const data: Record<string, any> = {};
    const amount = formData.get("amount");
    const interestValue = formData.get("interestValue");
    const paymentFrequency = formData.get("paymentFrequency");
    const duration = formData.get("duration");
    const description = formData.get("description");
    const status = formData.get("status");

    if (amount) data.amount = Number(amount);
    if (interestValue) data.interestValue = Number(interestValue);
    if (paymentFrequency) data.paymentFrequency = paymentFrequency as string;
    if (duration) data.duration = Number(duration);
    if (description !== undefined) data.description = description as string;
    if (status) data.status = status as string;

    const res = await updateLoan(loan.id, data);
    if (res.success) {
      toast.success("Pinjaman berhasil diperbarui!");
      setIsEditingLoan(false);
      router.refresh();
    } else {
      toast.error(res.error || "Gagal memperbarui pinjaman");
    }
    setIsSavingLoan(false);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 px-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/loans" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Detail Pinjaman</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm md:text-base">Informasi lengkap kontrak pinjaman dan riwayat setoran nasabah.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Info & History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 md:p-8 space-y-6 relative overflow-hidden"
          >
            {/* Status Badge Background */}
            <div className={`absolute top-0 right-0 w-32 h-32 ${bgBlurClasses[config.color]} blur-[50px] -z-10 rounded-bl-full`} />
            
            <div className="flex justify-between items-start border-b border-white/10 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                  <User className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{loan.borrower?.name || "Nasabah"}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{loan.borrower?.phone || "-"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 border shadow-lg",
                  badgeClasses[config.color]
                )}>
                  <config.icon className="w-4 h-4" />
                  {config.label}
                </div>
                {loan.loanType === 'PERIODIC' && (
                  <div className="px-4 py-2 rounded-full text-sm font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-lg shadow-purple-500/10">
                    Bunga Berkala
                  </div>
                )}
                <button
                  onClick={() => setIsEditingLoan(true)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400"
                  title="Edit Pinjaman"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Tanggal Mulai</p>
<p className="font-bold text-gray-800 dark:text-gray-100">{formatDate(loan.startDate)}</p>
              </div>
              {loan.loanType === 'FIXED' && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Layers className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Durasi / Tenor</p>
                  <p className="font-bold text-gray-800 dark:text-gray-100">{loan.duration} {loan.paymentFrequency === "DAILY" ? "Hari" : loan.paymentFrequency === "WEEKLY" ? "Minggu" : loan.paymentFrequency === "MONTHLY" ? "Bulan" : "Kali"}</p>
                </div>
              )}
              {loan.loanType === 'PERIODIC' && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Clock className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Frekuensi Bunga</p>
                  <p className="font-bold text-gray-800 dark:text-gray-100">
                    {loan.paymentFrequency === "DAILY" ? "Harian" : loan.paymentFrequency === "WEEKLY" ? "Mingguan" : loan.paymentFrequency === "MONTHLY" ? "Bulanan" : "Sekaligus"}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Banknote className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Pokok Pinjaman</p>
                <p className="font-bold text-emerald-600">{formatCurrency(Number(loan.amount))}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-1"><Percent className="w-3 h-3 text-gray-400 dark:text-gray-500" /> Pengaturan Bunga</p>
                <p className="font-bold text-rose-500">
                  {loan.interestType === "PERCENTAGE" ? `${loan.interestValue}%` : formatCurrency(Number(loan.interestValue))}
                </p>
              </div>
            </div>

            {loan.description && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-2 italic font-medium">
                  <FileText className="w-3.5 h-3.5 text-indigo-500" /> Keterangan Tambahan:
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700 leading-relaxed">
                  {loan.description}
                </p>
              </div>
            )}
          </motion.div>

          {/* Payment History */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 md:p-8"
          >
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <History className="w-5 h-5 text-indigo-500" /> Riwayat Setoran
            </h3>
            
            {loan.payments.length === 0 ? (
              <EmptyState 
                icon={Clock} 
                title="Belum Ada Setoran" 
                description="Setoran akan muncul setelah pembayaran pertama dicatat."
                action={{ label: "Bayar Sekarang", onClick: () => setIsPaymentModalOpen(true) }}
              />
            ) : (
              <div className="space-y-4">
                {loan.payments.map((payment: LoanPayment, index: number) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                        <TrendingUp className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 dark:text-gray-100">
                          {payment.paymentType === 'INTEREST' ? 'Setoran Bunga' : payment.paymentType === 'PRINCIPAL' ? 'Setoran Pokok' : `Setoran ke-${loan.payments.length - index}`}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(payment.paymentDate)} • {payment.paymentMethod}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className={cn("font-bold text-lg", payment.paymentType === 'INTEREST' ? "text-amber-500" : "text-emerald-500")}>
                          +{formatCurrency(Number(payment.amountPaid))}
                        </p>
                        {payment.paymentType === 'INTEREST' && (
                          <p className="text-[10px] text-amber-600/70 font-medium">Bunga Berkala</p>
                        )}
                      </div>
                      <div className="relative">
                        <button
                          onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === payment.id ? null : payment.id); }}
                          className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors text-gray-400 dark:text-gray-500"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {openDropdownId === payment.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setOpenDropdownId(null)} />
                            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[130px] z-20">
                              <button
                                onClick={() => { setEditingPayment(payment); setOpenDropdownId(null); }}
                                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button
                                onClick={() => { setDeletePaymentId(payment.id); setOpenDropdownId(null); }}
                                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Hapus
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Debt Summary */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 md:p-8 border-blue-500/30 bg-blue-500/5 sticky top-8"
          >
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-4 text-gray-900 dark:text-gray-100">
              <Calculator className="w-6 h-6 text-blue-500" /> Ringkasan Hutang
            </h3>
            
            <div className="space-y-6">
              {loan.loanType === 'FIXED' && (
                <div>
                  <div className="flex justify-between items-center text-sm mb-2">
                    <span className="text-gray-500 dark:text-gray-400">Progres Pelunasan</span>
                    <span className="font-bold text-blue-600">{progressPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden border border-gray-100 dark:border-gray-700">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        progressPercentage === 100 ? "bg-emerald-500" : "bg-blue-500"
                      )}
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              )}

              {loan.loanType === 'FIXED' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-center">
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider mb-1">Telah Dibayar</p>
                    <p className="font-bold text-emerald-500 text-sm">{formatCurrency(totalPaid)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-center">
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider mb-1">Sisa Hutang</p>
                    <p className="font-bold text-rose-500 text-sm">{formatCurrency(Number(loan.remainingBalance))}</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-center">
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider mb-1">Sisa Hutang Pokok</p>
                    <p className="font-bold text-blue-600 text-lg">{formatCurrency(Number(loan.remainingBalance))}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                    <p className="text-[10px] text-amber-500 uppercase font-bold tracking-wider mb-1">Bunga Terbayar</p>
                    <p className="font-bold text-amber-500 text-lg">
                      {formatCurrency(totalInterestPaid)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <p className="text-[10px] text-emerald-500 uppercase font-bold tracking-wider mb-1">Total Akumulasi (Pokok + Bunga)</p>
                    <p className="font-black text-emerald-500 text-xl">
                      {formatCurrency(Number(loan.amount) + totalInterestPaid)}
                    </p>
                  </div>
                </div>
              )}

              <div className="py-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">
                  {loan.loanType === 'PERIODIC' ? 'Total Pokok Pinjaman' : 'Total Kewajiban Awal'}
                </p>
                <p className="text-3xl font-black text-gray-900 dark:text-gray-100">{formatCurrency(Number(loan.totalToPay || 0))}</p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                    {loan.loanType === 'PERIODIC' ? 'Biaya Bunga / Per' : 'Skema Angsuran'}
                  </p>
                  <span className="text-[10px] bg-blue-500/10 text-blue-600 px-2 py-0.5 rounded-full font-bold">
                    {loan.paymentFrequency === "DAILY" ? "HARIAN" : loan.paymentFrequency === "WEEKLY" ? "MINGGUAN" : loan.paymentFrequency === "MONTHLY" ? "BULANAN" : "LUNAS SEKALIGUS"}
                  </span>
                </div>
                
                <div>
                  <p className="text-xl font-bold text-blue-600">{formatCurrency(installmentAmount)}</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 italic">
                    {loan.loanType === 'PERIODIC' 
                      ? `* Bunga yang harus dibayar setiap ${loan.paymentFrequency === "DAILY" ? "hari" : loan.paymentFrequency === "WEEKLY" ? "minggu" : loan.paymentFrequency === "MONTHLY" ? "bulan" : "kali"}` 
                      : `* Estimasi per ${loan.paymentFrequency === "DAILY" ? "hari" : loan.paymentFrequency === "WEEKLY" ? "minggu" : loan.paymentFrequency === "MONTHLY" ? "bulan" : "pembayaran"}`}
                  </p>
                </div>
              </div>

              {loan.status !== "COMPLETED" && (
                <div className="pt-2">
                  <button 
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                  >
                    <DollarSign className="w-5 h-5" />
                    Bayar Sekarang
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Edit Payment Modal */}
      <AnimatePresence>
        {editingPayment && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingPayment(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-lg glass-card p-5 md:p-8 relative pointer-events-auto">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/20 blur-[60px] rounded-full -z-10" />
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Edit Setoran</h3>
                  <button onClick={() => setEditingPayment(null)} aria-label="Tutup" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleEditPayment} className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <Banknote className="w-4 h-4 text-emerald-500" /> Jumlah Bayar
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 font-bold">Rp</span>
                      <input
                        type="number"
                        name="amountPaid"
                        defaultValue={Number(editingPayment.amountPaid)}
                        className="w-full glass-input pl-12 text-lg font-bold"
                        required
                        min="1"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-purple-500" /> Tanggal
                      </label>
                      <input
                        type="date"
                        name="paymentDate"
                        defaultValue={new Date(editingPayment.paymentDate).toISOString().split('T')[0]}
                        className="w-full glass-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                        <Layers className="w-4 h-4 text-amber-500" /> Metode
                      </label>
                      <select name="paymentMethod" defaultValue={editingPayment.paymentMethod} className="w-full glass-input" required>
                        <option value="Tunai">Tunai</option>
                        <option value="Transfer">Transfer</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-4 shadow-xl shadow-blue-500/20"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Payment Confirmation */}
      <AnimatePresence>
        {deletePaymentId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletePaymentId(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-sm glass-card p-6 md:p-8 relative pointer-events-auto text-center">
                <div className="w-14 h-14 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4 border border-rose-500/30">
                  <AlertCircle className="w-7 h-7 text-rose-500" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-gray-100">Hapus Setoran</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Apakah Anda yakin ingin menghapus setoran ini? Tindakan ini tidak dapat dibatalkan.</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeletePaymentId(null)}
                    className="flex-1 py-3 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleDeletePayment}
                    disabled={isDeleting}
                    className="flex-1 py-3 px-4 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isDeleting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-5 h-5" />
                    )}
                    {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Loan Modal */}
      <AnimatePresence>
        {isEditingLoan && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditingLoan(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-lg glass-card p-5 md:p-8 relative pointer-events-auto max-h-[90vh] overflow-y-auto">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/20 blur-[60px] rounded-full -z-10" />
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Edit Pinjaman</h3>
                  <button onClick={() => setIsEditingLoan(false)} aria-label="Tutup" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleEditLoan} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <Banknote className="w-4 h-4 text-blue-500" /> Jumlah Pinjaman
                      </label>
                      <input type="number" name="amount" defaultValue={Number(loan.amount)} className="w-full glass-input" min="1000" />
                    </div>
                    <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <Percent className="w-4 h-4 text-rose-500" /> Nilai Bunga
                      </label>
                      <input type="number" name="interestValue" defaultValue={Number(loan.interestValue)} className="w-full glass-input" min="0" step="any" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-purple-500" /> Frekuensi
                      </label>
                      <select name="paymentFrequency" defaultValue={loan.paymentFrequency} className="w-full glass-input">
                        <option value="DAILY">Harian</option>
                        <option value="WEEKLY">Mingguan</option>
                        <option value="MONTHLY">Bulanan</option>
                        <option value="ONCE">Sekaligus</option>
                      </select>
                    </div>
                    <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <Layers className="w-4 h-4 text-indigo-500" /> Durasi
                      </label>
                      <input type="number" name="duration" defaultValue={loan.duration} className="w-full glass-input" min="0" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-indigo-500" /> Keterangan
                    </label>
                    <textarea name="description" defaultValue={loan.description || ''} className="w-full glass-input min-h-[80px]" rows={3} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Status
                    </label>
                    <select name="status" defaultValue={loan.status} className="w-full glass-input">
                      <option value="ACTIVE">Aktif</option>
                      <option value="COMPLETED">Lunas</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={isSavingLoan}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-4 shadow-xl shadow-blue-500/20"
                  >
                    {isSavingLoan ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {isSavingLoan ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <PaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        loan={{
          id: loan.id,
          borrowerName: loan.borrower.name,
          remainingBalance: Number(loan.remainingBalance),
          loanType: loan.loanType,
          interestValue: Number(loan.interestValue)
        }}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
