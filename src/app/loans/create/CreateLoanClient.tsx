"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, 
  Save, 
  Calculator, 
  User, 
  Banknote, 
  Percent, 
  Calendar,
  Clock,
  Layers,
  TrendingUp,
  CheckCircle2,
  Search,
  Smartphone,
  ArrowRightLeft,
  FileText,
  MapPin
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { formatCurrency, cn, formatDate } from "@/lib/utils";
import { createLoan } from "../actions";

interface Borrower {
  id: string;
  name: string;
  address: string;
}

export default function CreateLoanClient({ borrowers }: { borrowers: Borrower[] }) {
  const router = useRouter();
  
  // State for raw input strings to allow empty values
  const [inputs, setInputs] = useState({
    amount: "",
    interestValue: "",
    duration: "",
  });

  const [formData, setFormData] = useState({
    borrowerId: "",
    interestType: "NOMINAL", // FIXED to NOMINAL
    paymentFrequency: "MONTHLY", // DAILY, MONTHLY, ONCE
    loanType: "FIXED", // FIXED, PERIODIC
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    disbursementMethod: "Tunai",
    description: ""
  });

  const [borrowerSearch, setBorrowerSearch] = useState("");
  const [showBorrowerList, setShowBorrowerList] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".borrower-select-container")) {
        setShowBorrowerList(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [calculation, setCalculation] = useState({
    principal: 0,
    interest: 0,
    totalToPay: 0,
    installmentAmount: 0,
    totalInstallments: 0
  });

  // Numeric values derived from strings
  const numAmount = Number(inputs.amount.replace(/\./g, "")) || 0;
  const numInterest = formData.interestType === "PERCENTAGE"
    ? Number(inputs.interestValue) || 0
    : Number(inputs.interestValue.replace(/\./g, "")) || 0;

  // Logic to determine available frequencies
  const s = new Date(formData.startDate);
  const e = new Date(formData.dueDate);
  const diffDays = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  const diffMonths = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());

  const availableFrequencies: string[] = [];
  if (formData.loanType === 'PERIODIC') {
    availableFrequencies.push("DAILY", "WEEKLY", "MONTHLY");
  } else {
    if (diffDays >= 1) availableFrequencies.push("DAILY");
    if (diffDays >= 7 && diffDays % 7 === 0) availableFrequencies.push("WEEKLY");
    if (diffMonths >= 2) availableFrequencies.push("MONTHLY");
    availableFrequencies.push("ONCE");
  }

  // Auto-calculate duration based on frequency and dates (FIXED ONLY)
  useEffect(() => {
    if (formData.loanType === 'PERIODIC') return;

    let calculatedDuration = 1;
    if (formData.paymentFrequency === "DAILY") {
      calculatedDuration = diffDays > 0 ? diffDays : 1;
    } else if (formData.paymentFrequency === "WEEKLY") {
      calculatedDuration = Math.floor(diffDays / 7) || 1;
    } else if (formData.paymentFrequency === "MONTHLY") {
      calculatedDuration = diffMonths || 1;
    } else {
      calculatedDuration = 1;
    }
    
    setInputs(prev => ({ ...prev, duration: calculatedDuration.toString() }));
  }, [formData.paymentFrequency, formData.startDate, formData.dueDate, diffDays, diffMonths]);

  // Ensure selected frequency is always valid
  useEffect(() => {
    if (!availableFrequencies.includes(formData.paymentFrequency)) {
      setFormData(prev => ({ ...prev, paymentFrequency: availableFrequencies[0] || "DAILY" }));
    }
  }, [availableFrequencies, formData.paymentFrequency]);

  const numDuration = Number(inputs.duration) || 1;

  useEffect(() => {
    const interest = formData.interestType === "PERCENTAGE" ? numAmount * (numInterest / 100) : numInterest;
    const total = formData.loanType === "FIXED" ? (numAmount + interest) : numAmount;
    let installments = 1;
    
    if (formData.paymentFrequency === "DAILY") {
      installments = numDuration;
    } else if (formData.paymentFrequency === "WEEKLY") {
      installments = numDuration;
    } else if (formData.paymentFrequency === "MONTHLY") {
      installments = numDuration;
    } else {
      installments = 1;
    }

    setCalculation({
      principal: numAmount,
      interest: interest,
      totalToPay: total,
      installmentAmount: formData.loanType === "FIXED" ? (total / (installments || 1)) : interest,
      totalInstallments: installments
    });
  }, [numAmount, numInterest, numDuration, formData.paymentFrequency, formData.loanType]);

  const handleAmountChange = (val: string) => {
    // Remove non-numeric characters
    const numericValue = val.replace(/\D/g, "");
    // Format with dots
    const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setInputs({ ...inputs, amount: formattedValue });
  };

  const handleInterestChange = (val: string) => {
    if (formData.interestType === "PERCENTAGE") {
      const cleaned = val.replace(/[^0-9.,]/g, "").replace(/,/g, ".");
      const parts = cleaned.split(".");
      const numericValue = parts[0] + (parts.length > 1 ? "." + parts.slice(1).join("") : "");
      setInputs({ ...inputs, interestValue: numericValue });
    } else {
      const numericValue = val.replace(/\D/g, "");
      const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setInputs({ ...inputs, interestValue: formattedValue });
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.borrowerId) {
      toast.error("Silakan pilih nasabah terlebih dahulu");
      return;
    }
    if (numAmount < 1000) {
      toast.error("Jumlah pinjaman minimal Rp 1.000");
      return;
    }
    
    const data = new FormData();
    data.append("borrowerId", formData.borrowerId);
    data.append("amount", numAmount.toString());
    data.append("interestType", formData.interestType);
    data.append("interestValue", numInterest.toString());
    data.append("paymentFrequency", formData.paymentFrequency);
    data.append("duration", formData.loanType === 'PERIODIC' ? "0" : numDuration.toString());
    data.append("startDate", formData.startDate);
    data.append("loanType", formData.loanType);
    data.append("disbursementMethod", formData.disbursementMethod);
    data.append("description", formData.description);

    const toastId = toast.loading("Menerbitkan pinjaman...");
    const res = await createLoan(data);
    if (res.success) {
      toast.success("Pinjaman berhasil diterbitkan! 🎉", { id: toastId });
      router.push("/loans");
    } else {
      toast.error(res.error || "Gagal menerbitkan pinjaman", { id: toastId });
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 px-4 pb-24">
      {/* Header with improved layout */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-5">
          <Link href="/loans" className="p-3 bg-gray-100 hover:bg-gray-100 border border-gray-200 rounded-2xl transition-all active:scale-90 group">
            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Sistem Kontrak</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-gray-900 leading-tight">Terbitkan Pinjaman</h1>
            <p className="text-gray-500 mt-1 text-sm md:text-base max-w-lg">Otomasi penagihan dan pantau riwayat pelunasan secara real-time.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="glass-card p-8 md:p-10 space-y-10 border-gray-200 relative overflow-hidden">
              {/* Subtle background decoration */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] -z-10 rounded-full" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 blur-[100px] -z-10 rounded-full" />

              {/* Step 1: Select Borrower */}
              <div className="space-y-5 borrower-select-container">
                <div className="flex items-center justify-between">
                  <label htmlFor="borrowerSearch" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    Pilih Nasabah
                  </label>
                  {formData.borrowerId && (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full font-bold border border-emerald-500/20 uppercase tracking-widest">Tervalidasi</span>
                  )}
                </div>
                
                <div className="relative">
                  <div className="relative group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-600 transition-colors" />
                    <input 
                      id="borrowerSearch"
                      type="text"
                      placeholder="Cari nama nasabah dari database..."
                      className="w-full glass-input pl-14 py-5 text-lg font-medium border-gray-200 focus:border-blue-500/50 focus:bg-gray-100 transition-all rounded-2xl"
                      value={borrowerSearch}
                      onFocus={() => setShowBorrowerList(true)}
                      onChange={(e) => {
                        setBorrowerSearch(e.target.value);
                        setShowBorrowerList(true);
                      }}
                    />
                  </div>

                  {showBorrowerList && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="absolute z-50 w-full mt-3 bg-white/95 border border-gray-200 rounded-[2rem] shadow-2xl overflow-hidden backdrop-blur-2xl ring-1 ring-gray-100"
                    >
                      <div className="max-h-72 overflow-y-auto custom-scrollbar p-2">
                        {borrowers
                          .filter(b => b.name.toLowerCase().includes(borrowerSearch.toLowerCase()))
                          .map(b => (
                            <button
                              key={b.id}
                              type="button"
                              className={cn(
                                "w-full px-6 py-4 text-left rounded-2xl flex items-center justify-between group transition-all mb-1",
                                formData.borrowerId === b.id ? "bg-blue-500/20 border border-blue-500/20" : "hover:bg-gray-50 border border-transparent"
                              )}
                              onClick={() => {
                                setFormData({...formData, borrowerId: b.id});
                                setBorrowerSearch(b.name);
                                setShowBorrowerList(false);
                              }}
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200 group-hover:bg-blue-500/10 group-hover:border-blue-500/20 transition-all font-bold text-gray-900">
                                  {b.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{b.name}</p>
                                  <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mt-0.5">
                                    <MapPin className="w-3 h-3 text-gray-600" />
                                    <span className="truncate max-w-[200px]">{b.address || "Alamat tidak tersedia"}</span>
                                  </div>
                                </div>
                              </div>
                              {formData.borrowerId === b.id && (
                                <motion.div layoutId="check" className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                                  <CheckCircle2 className="w-4 h-4 text-white" />
                                </motion.div>
                              )}
                            </button>
                          ))}
                        {borrowers.filter(b => b.name.toLowerCase().includes(borrowerSearch.toLowerCase())).length === 0 && (
                          <div className="p-10 text-center space-y-3">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto border border-gray-100">
                               <Search className="w-6 h-6 text-gray-600" />
                            </div>
                            <p className="text-gray-500 text-sm italic">Nasabah tidak ditemukan.</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Step 2: Loan System Selection */}
              <div className="space-y-5">
                <label htmlFor="loanType" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                      <Calculator className="w-3.5 h-3.5 text-purple-500" />
                    </div>
                    Sistem Penagihan
                  </label>
                  <input type="hidden" id="loanType" value={formData.loanType} readOnly />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, loanType: "FIXED"})}
                    className={cn(
                      "relative p-6 rounded-3xl border-2 text-left transition-all duration-500 group overflow-hidden",
                      formData.loanType === "FIXED" 
                        ? "bg-purple-500/10 border-purple-500 shadow-2xl shadow-purple-500/10 scale-[1.02]" 
                        : "bg-gray-100 border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {formData.loanType === "FIXED" && (
                      <motion.div 
                        layoutId="active-glow"
                        className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent -z-10"
                      />
                    )}
                    <div className="flex items-center gap-5 mb-4">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg",
                        formData.loanType === "FIXED" ? "bg-purple-500 text-white shadow-purple-500/40 rotate-3" : "bg-gray-100 text-gray-500 group-hover:text-gray-900"
                      )}>
                        <Calendar className="w-7 h-7" />
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 uppercase tracking-tight text-lg leading-none">Angsuran Tetap</h4>
                        <span className="text-[9px] text-purple-500 font-bold uppercase tracking-widest mt-1 block">Rekomendasi</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed font-medium">
                      Sistem bunga flat di mana nasabah membayar cicilan pokok dan bunga dalam satu paket angsuran secara berkala.
                    </p>
                    {formData.loanType === "FIXED" && (
                      <div className="absolute top-5 right-5">
                        <CheckCircle2 className="w-6 h-6 text-purple-500" />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({...formData, loanType: "PERIODIC"})}
                    className={cn(
                      "relative p-6 rounded-3xl border-2 text-left transition-all duration-500 group overflow-hidden",
                      formData.loanType === "PERIODIC" 
                        ? "bg-blue-500/10 border-blue-500 shadow-2xl shadow-blue-500/10 scale-[1.02]" 
                        : "bg-gray-100 border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {formData.loanType === "PERIODIC" && (
                      <motion.div 
                        layoutId="active-glow"
                        className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent -z-10"
                      />
                    )}
                    <div className="flex items-center gap-5 mb-4">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg",
                        formData.loanType === "PERIODIC" ? "bg-blue-500 text-white shadow-blue-500/40 -rotate-3" : "bg-gray-100 text-gray-500 group-hover:text-gray-900"
                      )}>
                        <TrendingUp className="w-7 h-7" />
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 uppercase tracking-tight text-lg leading-none">Bunga Berkala</h4>
                        <span className="text-[9px] text-blue-600 font-bold uppercase tracking-widest mt-1 block">Fleksibel</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed font-medium">
                      Nasabah hanya diwajibkan membayar bunga setiap periode. Pinjaman baru dianggap lunas saat pokok dibayar sekaligus.
                    </p>
                    {formData.loanType === "PERIODIC" && (
                      <div className="absolute top-5 right-5">
                        <CheckCircle2 className="w-6 h-6 text-blue-600" />
                      </div>
                    )}
                  </button>
                </div>
              </div>

              {/* Step 3: Amounts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-4">
                  <label htmlFor="amount" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                      <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    Jumlah Pinjaman (Pokok)
                  </label>
                  <div className="relative group">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 font-black text-lg group-focus-within:text-emerald-600 transition-colors">Rp</span>
                    <input 
                      id="amount"
                      required
                      type="text" 
                      value={inputs.amount}
                      placeholder="0"
                      className="w-full glass-input pl-14 py-6 text-2xl font-black text-gray-900 border-gray-200 focus:border-emerald-500/50 rounded-2xl"
                      onChange={(e) => handleAmountChange(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, interestType: "NOMINAL" }))}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all ${
                        formData.interestType === "NOMINAL" 
                          ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-gray-100" 
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      Nominal (Rp)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, interestType: "PERCENTAGE" }))}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all ${
                        formData.interestType === "PERCENTAGE" 
                          ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-gray-100" 
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      Persentase (%)
                    </button>
                  </div>
                  <label htmlFor="interestValue" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                      <Percent className="w-3.5 h-3.5 text-rose-500" />
                    </div>
                    {formData.interestType === "NOMINAL" ? "Nilai Bunga (Nominal)" : "Persentase Bunga (%)"}
                  </label>
                  <div className="relative group">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 font-black text-lg group-focus-within:text-rose-500 transition-colors">
                      {formData.interestType === "NOMINAL" ? "Rp" : "%"}
                    </span>
                    <input 
                      id="interestValue"
                      required
                      type="text" 
                      value={inputs.interestValue}
                      className="w-full glass-input pl-14 py-6 text-2xl font-black text-gray-900 border-gray-200 focus:border-rose-500/50 rounded-2xl"
                      placeholder="0"
                      onChange={(e) => handleInterestChange(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Step 4: Schedule Settings */}
              <div className="space-y-6 pt-4">
                <label htmlFor="scheduleConfig" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    Konfigurasi Jadwal & Durasi
                </label>
                <input type="hidden" id="scheduleConfig" value="1" readOnly />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 rounded-[2.5rem] bg-gray-50/50 border border-gray-200 shadow-inner relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-gray-50/30 rounded-full blur-3xl" />
                    
                    <div className="space-y-3">
                      <label htmlFor="startDate" className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Mulai Kontrak</label>
                      <input 
                        id="startDate"
                        required
                        type="date" 
                        value={formData.startDate}
                        className="w-full glass-input border-gray-100 focus:border-blue-500/30 rounded-xl"
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      />
                    </div>

                    {formData.loanType === 'FIXED' && (
                      <div className="space-y-3">
                        <label htmlFor="dueDate" className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Jatuh Tempo Akhir</label>
                        <input 
                          id="dueDate"
                          required
                          type="date" 
                          value={formData.dueDate}
                          min={formData.startDate}
                          className="w-full glass-input border-gray-100 focus:border-rose-500/30 rounded-xl"
                          onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                        />
                        <p className="text-[10px] text-rose-600 mt-2 px-1 font-medium bg-rose-500/10 inline-block py-1 rounded-lg border border-rose-500/20">
                          Durasi: <span className="font-black underline">{diffDays} Hari</span> ({diffMonths} Bulan)
                        </p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <label htmlFor="paymentFrequency" className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                        {formData.loanType === 'PERIODIC' ? 'Frekuensi Penagihan' : 'Siklus Pembayaran'}
                      </label>
                      <input type="hidden" id="paymentFrequency" value={formData.paymentFrequency} readOnly />
                      <div className="flex gap-2 p-1.5 bg-gray-100 rounded-2xl border border-gray-100">
                        {availableFrequencies.map((freq) => (
                          <button 
                            key={freq}
                            type="button"
                            className={`flex-1 py-3 text-[9px] font-black rounded-xl transition-all uppercase tracking-widest ${formData.paymentFrequency === freq ? "bg-blue-600 text-white shadow-xl shadow-blue-600/10 border border-blue-500/30" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}
                            onClick={() => setFormData({...formData, paymentFrequency: freq})}
                          >
                            {freq === "DAILY" ? "Harian" : freq === "WEEKLY" ? "Minggu" : freq === "MONTHLY" ? "Bulan" : "Sekali"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {formData.loanType === 'FIXED' && (
                      <div className="space-y-3">
                        <label htmlFor="duration" className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Total Tenor</label>
                        <div className="relative">
                          <input 
                            id="duration"
                            readOnly
                            type="number" 
                            value={inputs.duration}
                            className="w-full glass-input border-gray-100 opacity-50 cursor-not-allowed rounded-xl font-black text-blue-600"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-[10px] font-black uppercase tracking-widest">
                            {formData.paymentFrequency === "DAILY" ? "Hari" : formData.paymentFrequency === "WEEKLY" ? "Minggu" : formData.paymentFrequency === "MONTHLY" ? "Bulan" : "Kali"}
                          </span>
                        </div>
                      </div>
                    )}
                </div>
              </div>

              {/* Step 5: Disbursement */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-5">
                  <label htmlFor="disbursementMethod" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                      <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-500" />
                    </div>
                    Metode Pencairan Dana
                  </label>
                  <input type="hidden" id="disbursementMethod" value={formData.disbursementMethod} readOnly />
                  <div className="flex gap-3 p-1.5 bg-gray-100 rounded-2xl border border-gray-200">
                    {[
                      { id: "Tunai", icon: Banknote, color: "emerald" },
                      { id: "Transfer", icon: Smartphone, color: "blue" },
                    ].map((method) => {
                      const methodSelectedClasses: Record<string, string> = {
                        emerald: "bg-emerald-500/20 text-emerald-600 border-emerald-500/50 shadow-lg shadow-emerald-500/10",
                        blue: "bg-blue-500/20 text-blue-500 border-blue-500/50 shadow-lg shadow-blue-500/10",
                      };
                      return (
                      <button
                        key={method.id}
                        type="button"
                        className={cn(
                          "flex-1 py-4 px-4 rounded-xl font-black text-[10px] transition-all flex items-center justify-center gap-3 border uppercase tracking-[0.1em]",
                          formData.disbursementMethod === method.id
                            ? methodSelectedClasses[method.color]
                            : "text-gray-500 hover:text-gray-900 border-transparent hover:bg-gray-50"
                        )}
                        onClick={() => setFormData({...formData, disbursementMethod: method.id})}
                      >
                        <method.icon className="w-4 h-4" />
                        {method.id}
                      </button>
                    )})}
                  </div>
                </div>

                <div className="space-y-5">
                  <label htmlFor="description" className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-gray-500/10 flex items-center justify-center border border-gray-500/20">
                      <FileText className="w-3.5 h-3.5 text-gray-500" />
                    </div>
                    Keterangan (Opsional)
                  </label>
                  <input 
                    id="description"
                    type="text"
                    value={formData.description}
                    placeholder="Contoh: Pinjaman modal usaha warung..."
                    className="w-full glass-input py-4 px-5 border-gray-200 focus:border-gray-300 rounded-2xl font-medium"
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>

              {/* Submit Button with improved styling */}
              <div className="pt-8">
                {(!formData.borrowerId || numAmount <= 0) && (
                  <p className="text-xs text-amber-500 font-medium mb-2 text-center">
                    {!formData.borrowerId ? "Pilih nasabah terlebih dahulu" : "Masukkan jumlah pinjaman"}
                  </p>
                )}
                <button 
                  type="submit" 
                  disabled={!formData.borrowerId || numAmount <= 0}
                  className="w-full btn-primary flex items-center justify-center gap-4 py-6 rounded-[2rem] shadow-[0_20px_50px_rgba(59,130,246,0.3)] hover:shadow-[0_20px_50px_rgba(59,130,246,0.5)] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:pointer-events-none"
                >
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center border border-gray-200">
                    <Save className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-lg leading-tight">Konfirmasi & Terbitkan</p>
                    <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest mt-0.5">Simpan kontrak ke database</p>
                  </div>
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-10 border-blue-500/30 bg-blue-900/10 sticky top-8 shadow-2xl relative overflow-hidden group"
          >
            {/* Animated Glow in background */}
            <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse" />
            
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4 border-b border-gray-200 pb-6">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 shadow-inner">
                  <Calculator className="w-7 h-7 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Kalkulasi</h3>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Estimasi Real-time</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1.5">Pokok Pinjaman</p>
                    <p className="text-xl font-bold text-gray-900 leading-none">{formatCurrency(calculation.principal).replace(",00", "")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1.5">Biaya Bunga</p>
                    <p className="text-xl font-bold text-rose-500 leading-none">+{formatCurrency(calculation.interest).replace(",00", "")}</p>
                  </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-gradient-to-br from-blue-600 to-blue-800 shadow-2xl shadow-blue-500/10 border border-white/20 relative overflow-hidden group-hover:scale-[1.03] transition-transform duration-500">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <p className="text-[10px] text-blue-100 uppercase font-black tracking-[0.2em] mb-2 opacity-80">
                    {formData.loanType === "FIXED" ? "Total Kewajiban" : "Total Pokok"}
                  </p>
                  <p className="text-4xl font-black text-white leading-none tracking-tighter">
                    {formatCurrency(calculation.totalToPay).replace(",00", "")}
                  </p>
                </div>

                <div className="space-y-4 p-8 rounded-[2.5rem] bg-gray-50 border border-gray-100 backdrop-blur-md">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">
                        {formData.loanType === "FIXED" ? "Angsuran Tetap" : "Bunga Rutin"}
                      </p>
                      <p className="text-2xl font-black text-emerald-600 tracking-tight">
                        {formatCurrency(calculation.installmentAmount).replace(",00", "")}
                      </p>
                    </div>
                    <div className="bg-emerald-500/10 px-4 py-2 rounded-2xl border border-emerald-500/20">
                      <p className="text-[8px] text-emerald-600 font-black uppercase tracking-widest text-center">{formData.paymentFrequency === "ONCE" ? "SEKALI" : formData.paymentFrequency}</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-100">
                    <p className="text-[9px] text-gray-500 leading-relaxed font-bold italic">
                      {calculation.totalInstallments > 1 
                        ? `* Kontrak ini melibatkan ${calculation.totalInstallments} kali pembayaran rutin selama masa pinjaman.` 
                        : "* Pembayaran dilakukan satu kali sesuai tanggal jatuh tempo yang ditetapkan."}
                    </p>
                  </div>

                  {formData.loanType === 'FIXED' && calculation.totalInstallments > 1 && (
                    <div className="pt-2">
                      <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <p className="text-[9px] text-gray-900 uppercase font-black tracking-widest">Simulasi Jadwal</p>
                      </div>
                      <div className="space-y-3">
                        {[...Array(Math.min(calculation.totalInstallments, 4))].map((_, i) => (
                          <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-gray-100 border border-gray-100 group/row hover:bg-gray-100 transition-colors">
                            <span className="text-[10px] text-gray-500 font-bold">Ke-{i + 1}</span>
                            <span className="text-[10px] text-gray-900 font-black">
                              {formatDate(new Date(new Date(formData.startDate).getTime() + (i + 1) * (formData.paymentFrequency === "DAILY" ? 86400000 : formData.paymentFrequency === "WEEKLY" ? 604800000 : 2592000000)))}
                            </span>
                          </div>
                        ))}
                        {calculation.totalInstallments > 4 && (
                          <div className="text-center">
                             <div className="w-1 h-1 bg-gray-700 rounded-full mx-auto my-1" />
                             <div className="w-1 h-1 bg-gray-700 rounded-full mx-auto my-1" />
                             <p className="text-[8px] text-gray-600 font-black uppercase tracking-tighter mt-1">+ {calculation.totalInstallments - 4} Angsuran Lainnya</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-amber-500" />
                  </div>
                  <p className="text-[10px] text-amber-700/80 leading-relaxed font-medium">
                    <strong className="text-amber-500 font-black uppercase tracking-widest block mb-1">Audit Cerdas:</strong>
                    Sistem akan memantau keterlambatan nasabah secara otomatis berdasarkan frekuensi <span className="text-amber-500 font-bold underline">{formData.paymentFrequency}</span> yang Anda pilih.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

