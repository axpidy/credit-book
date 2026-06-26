"use client";

import { useState, useRef } from "react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  User,
  Users,
  Phone,
  MapPin,
  TrendingUp,
  Banknote,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Upload
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import toast from "react-hot-toast";
import { formatCurrency, cn, formatDate } from "@/lib/utils";
import { createBorrower, deleteBorrower, updateBorrower, importBorrowersCSV } from "./actions";

export interface Borrower {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: string | Date;
  totalLoansCount: number;
  activeLoanCount: number;
  totalRemainingBalance: number;
  totalTurnover: number;
  riskStatus: "CLEAN" | "ACTIVE" | "OVERDUE";
  repaymentProgress: number;
}

const riskConfig = {
  CLEAN: { label: "Lunas / Bersih", color: "emerald", icon: ShieldCheck },
  ACTIVE: { label: "Aktif", color: "blue", icon: ShieldQuestion },
  OVERDUE: { label: "Macet / Overdue", color: "rose", icon: ShieldAlert },
};

const riskBadgeColors: Record<string, string> = {
  emerald: "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 border-emerald-500/20",
  blue: "bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 border-blue-500/20",
  rose: "bg-rose-500/10 dark:bg-rose-500/20 text-rose-500 border-rose-500/20",
};

const riskTextColors: Record<string, string> = {
  emerald: "text-emerald-500",
  blue: "text-blue-600",
  rose: "text-rose-500",
};

export default function BorrowerClient({ initialData }: { initialData: { borrowers: Borrower[]; nextCursor: string | null } }) {
  const [borrowers, setBorrowers] = useState(initialData.borrowers);
  const [cursor, setCursor] = useState(initialData.nextCursor);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useKeyboardShortcuts({
    'ctrl+n': () => openAddModal(),
    'ctrl+f': () => searchRef.current?.focus(),
  });

  const handleLoadMore = async () => {
    setLoading(true);
    const { getBorrowers } = await import("./actions");
    const result = await getBorrowers(cursor!);
    setBorrowers(prev => [...prev, ...result.borrowers]);
    setCursor(result.nextCursor);
    setLoading(false);
  };

  // Modal States
  const [modalType, setModalType] = useState<"CLOSED" | "FORM" | "CONFIRM_FORM" | "DELETE_CONFIRM">("CLOSED");
  const [actionType, setActionType] = useState<"ADD" | "EDIT">("ADD");
  
  // Data States
  const [selectedBorrower, setSelectedBorrower] = useState<Borrower | null>(null);
  const [formValues, setFormValues] = useState({ name: "", phone: "", address: "" });

  const filteredBorrowers = borrowers.filter((b) =>
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setActionType("ADD");
    setFormValues({ name: "", phone: "", address: "" });
    setModalType("FORM");
  };

  const openEditModal = (borrower: Borrower) => {
    setActionType("EDIT");
    setSelectedBorrower(borrower);
    setFormValues({ name: borrower.name, phone: borrower.phone, address: borrower.address });
    setModalType("FORM");
  };

  const openDeleteConfirm = (borrower: Borrower) => {
    setSelectedBorrower(borrower);
    setModalType("DELETE_CONFIRM");
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalType("CONFIRM_FORM");
  };

  const handleFinalSubmit = async () => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append("name", formValues.name);
    formData.append("phone", formValues.phone);
    formData.append("address", formValues.address);

    const toastId = toast.loading(actionType === "ADD" ? "Menyimpan nasabah..." : "Memperbarui nasabah...");
    
    let res;
    if (actionType === "ADD") {
      res = await createBorrower(formData);
    } else {
      res = await updateBorrower(selectedBorrower!.id, formData);
    }

    if (res.success) {
      toast.success(`Nasabah berhasil ${actionType === "ADD" ? "ditambahkan" : "diperbarui"}!`, { id: toastId });
      setModalType("CLOSED");
    } else {
      toast.error(res.error || "Gagal memproses data", { id: toastId });
    }
    setIsLoading(false);
  };

  const handleConfirmDelete = async () => {
    if (!selectedBorrower) return;
    setIsLoading(true);
    const toastId = toast.loading("Menghapus nasabah...");
    const res = await deleteBorrower(selectedBorrower.id);
    
    if (res.success) {
      toast.success("Nasabah berhasil dihapus", { id: toastId });
      setModalType("CLOSED");
    } else {
      toast.error(res.error || "Gagal menghapus nasabah", { id: toastId });
    }
    setIsLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Modal */}
      <AnimatePresence>
        {modalType !== "CLOSED" && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70]"
              onClick={() => !isLoading && setModalType("CLOSED")}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[80] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-lg glass-card p-6 md:p-8 relative max-h-[90vh] overflow-y-auto pointer-events-auto shadow-2xl border-gray-300 dark:border-gray-600">
                <div className="flex justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {modalType === "FORM" && (actionType === "ADD" ? "Tambah Nasabah" : "Edit Nasabah")}
                    {modalType === "CONFIRM_FORM" && "Konfirmasi"}
                    {modalType === "DELETE_CONFIRM" && "Hapus Data"}
                  </h3>
                  <button onClick={() => setModalType("CLOSED")} aria-label="Tutup" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {modalType === "FORM" && (
                  <form onSubmit={handleFormSubmit} className="space-y-5">
                    <div>
                      <label htmlFor="name" className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">Nama Lengkap</label>
                      <input 
                        id="name"
                        type="text" 
                        required 
                        placeholder="Contoh: Budi Santoso"
                        className="w-full glass-input" 
                        value={formValues.name}
                        onChange={(e) => setFormValues({...formValues, name: e.target.value})}
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">No. Telepon / WA</label>
                      <input 
                        id="phone"
                        type="text" 
                        required 
                        placeholder="Contoh: 08123456789"
                        className="w-full glass-input" 
                        value={formValues.phone}
                        onChange={(e) => setFormValues({...formValues, phone: e.target.value})}
                      />
                    </div>
                    <div>
                      <label htmlFor="address" className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">Alamat Lengkap</label>
                      <textarea 
                        id="address"
                        required 
                        placeholder="Jl. Merdeka No. 123..."
                        className="w-full glass-input" 
                        rows={3}
                        value={formValues.address}
                        onChange={(e) => setFormValues({...formValues, address: e.target.value})}
                      ></textarea>
                    </div>
                    <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 py-4 mt-2">
                      Lanjutkan
                    </button>
                  </form>
                )}

                {modalType === "CONFIRM_FORM" && (
                  <div className="space-y-6">
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6 text-center">
                      <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/30">
                        <User className="w-8 h-8 text-blue-600" />
                      </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Anda akan menyimpan data:</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formValues.name}</p>
                    </div>

                    <div className="space-y-4 p-5 rounded-2xl bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-700 text-sm">
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-gray-500 dark:text-gray-400 shrink-0">Telepon</span>
                        <span className="font-bold text-gray-900 dark:text-gray-100 text-right">{formValues.phone}</span>
                      </div>
                      <div className="w-full h-px bg-gray-100 dark:bg-gray-700" />
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-gray-500 dark:text-gray-400 shrink-0">Alamat</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100 text-right leading-relaxed">{formValues.address}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-8">
                      <button 
                        onClick={() => setModalType("FORM")}
                        disabled={isLoading}
                        className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-gray-100 hover:bg-gray-100 border border-gray-200 transition-colors disabled:opacity-50"
                      >
                        Kembali
                      </button>
                      <button 
                        onClick={handleFinalSubmit}
                        disabled={isLoading}
                        className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/10 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5" />
                        )}
                        {isLoading ? "Menyimpan..." : "Konfirmasi"}
                      </button>
                    </div>
                  </div>
                )}

                {modalType === "DELETE_CONFIRM" && selectedBorrower && (
                  <div className="space-y-6 text-center">
                    <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto border border-rose-500/30">
                      <AlertTriangle className="w-10 h-10 text-rose-500" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Hapus Nasabah?</h4>
                      <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
                        Data nasabah <strong className="text-gray-800 dark:text-gray-100">{selectedBorrower.name}</strong> akan dihapus selamanya. Pastikan tidak ada pinjaman aktif.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-8">
                      <button 
                        onClick={() => setModalType("CLOSED")}
                        disabled={isLoading}
                        className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 transition-colors disabled:opacity-50"
                      >
                        Batal
                      </button>
                      <button 
                        onClick={handleConfirmDelete}
                        disabled={isLoading}
                        className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/10 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-5 h-5" />
                        )}
                        Ya, Hapus
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 -mt-2 md:mt-0 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-500/5">
            <Users className="w-5 h-5 md:w-7 md:h-7 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight">Daftar Nasabah</h1>
            <p className="hidden md:block text-gray-500 dark:text-gray-400 text-sm mt-1">Kelola data peminjam dan informasi kontak mereka secara efisien.</p>
          </div>
        </div>
        <div className="hidden md:flex gap-3">
          <label className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg font-bold text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 cursor-pointer transition-all active:scale-95">
            <Upload className="w-3.5 h-3.5" />
            Import CSV
            <input
              type="file"
              accept=".csv"
              className="hidden"
              disabled={isImporting}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setIsImporting(true);
                const formData = new FormData();
                formData.append("file", file);
                const res = await importBorrowersCSV(formData);
                if (res.success) {
                  toast.success(`Import selesai: ${res.success} berhasil`);
                  if ((res as any).errors?.length > 0) {
                    toast.error((res as any).errors.slice(0, 3).join("\n"));
                  }
                } else {
                  toast.error(res.error || "Gagal import");
                }
                setIsImporting(false);
                e.target.value = "";
              }}
            />
          </label>
          <a href="/api/backup" className="btn-primary items-center justify-center gap-2 py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/10 text-white font-bold rounded-lg inline-flex">
            Download Excel
          </a>
          <button onClick={openAddModal} className="btn-primary flex items-center justify-center gap-3 py-3.5 px-6 shadow-xl shadow-blue-500/10">
            <Plus className="w-5 h-5" />
            <span className="font-bold">Tambah Nasabah Baru</span>
          </button>
        </div>
      </div>

      {/* Mobile Floating Action Button */}
      <button 
        onClick={openAddModal}
        className="md:hidden fixed right-6 bottom-24 z-[60] w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-500/20 border border-white/30 active:scale-90 transition-transform ring-4 ring-gray-200 dark:ring-gray-700"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Search Bar - Modernized */}
      <div className="glass-card p-3 shadow-lg border-gray-200 dark:border-gray-700">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-gray-500 dark:text-gray-400" />
          <input 
            ref={searchRef}
            type="text" 
            placeholder="Cari nasabah dari database..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full glass-input pl-12 py-3 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 font-medium"
          />
        </div>
      </div>

      {/* Responsive View: Desktop Table & Mobile Cards */}
      <div className="space-y-6">
        {/* Mobile View (Cards) */}
        <div className="grid grid-cols-1 gap-6 lg:hidden">
          {filteredBorrowers.length === 0 ? (
            <EmptyState icon={Users} title="Nasabah Tidak Ditemukan" description="Tidak ada nasabah dengan nama yang cocok." />
          ) : (
            filteredBorrowers.map((borrower, i) => {
              const risk = riskConfig[borrower.riskStatus] || riskConfig.CLEAN;
              return (
                <motion.div 
                  key={borrower.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-6 relative overflow-hidden group border-gray-200 dark:border-gray-700 shadow-xl"
                >
                  {/* Smart Status Badge */}
                  <div className={cn(
                    "absolute top-0 right-0 px-4 py-1.5 rounded-bl-2xl text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-1.5 border-l border-b transition-all duration-500",
                    riskBadgeColors[risk.color]
                  )}>
                    <risk.icon className="w-3 h-3" />
                    {risk.label}
                  </div>

                  <div className="flex justify-between items-start gap-4 mb-6">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 font-black text-xl border border-blue-500/20 shadow-inner">
                        {borrower.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-black text-gray-900 dark:text-gray-100 text-xl truncate leading-tight uppercase tracking-tight pr-10">{borrower.name}</h4>
                        <div className="flex items-center gap-2 mt-1.5 text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-100 dark:border-gray-700 text-[10px] font-bold">
                            <Phone className="w-3 h-3 text-blue-600" />
                            {borrower.phone}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Financial Quick Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="p-3.5 rounded-2xl bg-gray-50/50 dark:bg-gray-800/30 border border-gray-100 dark:border-gray-700 space-y-1">
                      <p className="text-[9px] text-gray-500 dark:text-gray-400 uppercase font-black tracking-widest flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3 text-purple-500" /> Kontrak
                      </p>
                      <p className="text-sm font-black text-gray-900 dark:text-gray-100">{borrower.totalLoansCount} Pinjaman</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-gray-50/50 dark:bg-gray-800/30 border border-gray-100 dark:border-gray-700 space-y-1">
                      <p className="text-[9px] text-gray-500 dark:text-gray-400 uppercase font-black tracking-widest flex items-center gap-1.5">
                        <Banknote className="w-3 h-3 text-emerald-500" /> Sisa Hutang
                      </p>
                      <p className="text-sm font-black text-emerald-500">{formatCurrency(borrower.totalRemainingBalance).replace(",00", "")}</p>
                    </div>
                  </div>
                  
                  {/* Membership Detail & Actions */}
                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-2 text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">
                         <Calendar className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                       {formatDate(borrower.createdAt)}
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => openEditModal(borrower)} 
                        className="p-2.5 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl text-blue-600 border border-blue-500/20 transition-all active:scale-90"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => openDeleteConfirm(borrower)} 
                        className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl text-rose-500 border border-rose-500/20 transition-all active:scale-90"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Visual Progress Bar (Subtle) */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100 dark:bg-gray-700">
                     <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: `${borrower.repaymentProgress}%` }}
                       className={cn(
                         "h-full rounded-r-full transition-all duration-1000",
                         borrower.riskStatus === 'OVERDUE' ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" : "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                       )}
                     />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Desktop View (Table) */}
        <div className="hidden lg:block glass-card overflow-hidden shadow-2xl border-gray-200 dark:border-gray-700">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-5 font-black text-[10px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Nasabah / Status</th>
                <th className="px-6 py-5 font-black text-[10px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Kapasitas (Turnover)</th>
                <th className="px-6 py-5 font-black text-[10px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Sisa Hutang</th>
                <th className="px-6 py-5 font-black text-[10px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Repayment</th>
                <th className="px-6 py-5 font-black text-[10px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredBorrowers.map((borrower, i) => {
                const risk = riskConfig[borrower.riskStatus] || riskConfig.CLEAN;
                return (
                  <tr key={borrower.id} className="hover:bg-white/[0.02] transition-all group">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 font-black border border-blue-500/20 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-blue-500/5 transition-all">
                          {borrower.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-gray-900 dark:text-gray-100 uppercase tracking-tight">{borrower.name}</p>
                          <div className={cn(
                            "flex items-center gap-1.5 text-[9px] font-black uppercase mt-1",
                            riskTextColors[risk.color]
                          )}>
                            <risk.icon className="w-3 h-3" />
                            {risk.label}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatCurrency(borrower.totalTurnover).replace(",00", "")}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest mt-1">{borrower.totalLoansCount} Pinjaman</p>
                    </td>
                    <td className="px-6 py-6">
                      <p className={cn("text-sm font-black", borrower.totalRemainingBalance > 0 ? "text-emerald-500" : "text-gray-500 dark:text-gray-400")}>
                        {formatCurrency(borrower.totalRemainingBalance).replace(",00", "")}
                      </p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="w-24 space-y-2">
                        <div className="flex justify-between items-center text-[9px] font-black text-gray-500 dark:text-gray-400">
                          <span>{Math.round(borrower.repaymentProgress)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden border border-gray-100 dark:border-gray-700">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-1000",
                              borrower.riskStatus === 'OVERDUE' ? "bg-rose-500" : "bg-blue-500"
                            )}
                            style={{ width: `${borrower.repaymentProgress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                        <button onClick={() => openEditModal(borrower)} className="p-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 rounded-xl transition-all border border-blue-500/10 hover:border-blue-500/30">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => openDeleteConfirm(borrower)} className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-xl transition-all border border-rose-500/10 hover:border-rose-500/30">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {cursor && filteredBorrowers.length > 0 && (
          <div className="text-center py-4">
            <button onClick={handleLoadMore} disabled={loading}
              className="px-6 py-3 rounded-xl font-bold text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 transition-all active:scale-95 disabled:opacity-50">
              {loading ? "Memuat..." : "Muat Lebih Banyak"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
