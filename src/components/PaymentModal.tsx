"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Banknote, Calendar, Hash, Save, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/utils";
import { createPayment } from "@/app/loans/actions";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  loan: {
    id: string;
    borrowerName: string;
    remainingBalance: number;
    loanType: string;
    interestValue: number;
  } | null;
}

export default function PaymentModal({ isOpen, onClose, onSuccess, loan }: PaymentModalProps) {
  const [amountInput, setAmountInput] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [formDataPayload, setFormDataPayload] = useState<FormData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentType, setPaymentType] = useState<"INTEREST" | "PRINCIPAL" | "INSTALLMENT">("INSTALLMENT");

  // Reset payment type and amount when loan changes or modal opens
  useEffect(() => {
    if (isOpen && loan) {
      if (loan.loanType === 'PERIODIC') {
        setPaymentType("INTEREST");
        const formatted = loan.interestValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        setAmountInput(formatted);
      } else {
        setPaymentType("INSTALLMENT");
        setAmountInput("");
      }
      setIsConfirming(false);
    }
  }, [isOpen, loan]);

  if (!loan) return null;

  const numAmount = Number(amountInput.replace(/\./g, "")) || 0;

  const handleAmountChange = (val: string) => {
    const numericValue = val.replace(/\D/g, "");
    const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setAmountInput(formattedValue);
  };

  function handleInitialSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (numAmount < 1) {
      toast.error("Jumlah bayar tidak valid");
      return;
    }
    if (!loan) return;
    if (numAmount > loan.remainingBalance) {
      toast.error("Jumlah bayar melebihi sisa saldo");
      return;
    }
    const formData = new FormData(e.currentTarget);
    formData.set("amountPaid", numAmount.toString()); // Overwrite with actual number
    formData.set("paymentType", paymentType);
    setFormDataPayload(formData);
    setIsConfirming(true);
  }

  async function handleFinalSubmit() {
    if (!formDataPayload) return;
    setIsLoading(true);
    
    const toastId = toast.loading("Memproses setoran...");
    const res = await createPayment(formDataPayload);
    
    if (res.success) {
      toast.success("Setoran berhasil dicatat! 🎉", { id: toastId });
      setIsConfirming(false);
      setAmountInput("");
      if (onSuccess) onSuccess();
      onClose();
    } else {
      toast.error(res.error || "Gagal memproses setoran", { id: toastId });
    }
    setIsLoading(false);
  }

  // Handle closing modal
  const handleClose = () => {
    setIsConfirming(false);
    setAmountInput("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="w-full max-w-lg glass-card p-5 md:p-8 relative max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/20 blur-[60px] rounded-full -z-10" />

              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">{isConfirming ? "Konfirmasi Setoran" : "Catat Setoran"}</h3>
                <button onClick={handleClose} aria-label="Tutup" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!isConfirming ? (
                <>
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-8">
                    <p className="text-xs text-blue-400 uppercase tracking-widest font-bold mb-1">Nasabah</p>
                    <p className="text-lg font-bold">{loan.borrowerName}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-gray-500">Sisa Saldo Pokok:</span>
                      <span className="text-sm font-bold text-blue-400">{formatCurrency(loan.remainingBalance)}</span>
                    </div>
                  </div>

                  {loan.loanType === 'PERIODIC' && (
                    <div className="space-y-3 mb-6">
                      <label className="text-sm font-medium text-gray-600">Pilih Jenis Pembayaran</label>
                          <div className="flex gap-2 p-1 bg-gray-100 rounded-xl border border-gray-200">
                        <button 
                          type="button"
                          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${paymentType === "INTEREST" ? "bg-amber-500 text-white shadow-lg" : "text-gray-500 hover:text-gray-700"}`}
                          onClick={() => {
                            setPaymentType("INTEREST");
                            const formatted = loan.interestValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                            setAmountInput(formatted);
                          }}
                        >
                          Bayar Bunga
                        </button>
                        <button 
                          type="button"
                          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${paymentType === "PRINCIPAL" ? "bg-blue-500 text-white shadow-lg" : "text-gray-500 hover:text-gray-700"}`}
                          onClick={() => {
                            setPaymentType("PRINCIPAL");
                            const formatted = loan.remainingBalance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                            setAmountInput(formatted);
                          }}
                        >
                          Bayar Pokok
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-500 italic px-1 text-center">
                        {paymentType === "INTEREST" 
                          ? `* Pembayaran bunga sebesar ${formatCurrency(loan.interestValue)} (Sisa saldo tetap).` 
                          : "* Pembayaran pokok akan langsung mengurangi sisa saldo pinjaman."}
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleInitialSubmit} className="space-y-6">
                    <input type="hidden" name="loanId" value={loan.id} />
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600 flex items-center gap-2 mb-2">
                        <Banknote className="w-4 h-4 text-emerald-500" /> Jumlah Bayar
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">Rp</span>
                        <input 
                          type="text" 
                          required 
                          value={amountInput}
                          placeholder="0" 
                          readOnly={loan.loanType === 'PERIODIC' && (paymentType === 'INTEREST' || paymentType === 'PRINCIPAL')}
                          className="w-full glass-input pl-12 text-lg font-bold read-only:opacity-70 read-only:cursor-not-allowed" 
                          onChange={(e) => handleAmountChange(e.target.value)}
                        />
                      </div>
                      {paymentType !== "INTEREST" && (
                        <p className="text-xs text-gray-500 mt-2">Maksimal: {formatCurrency(loan.remainingBalance)}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                      <label className="text-sm font-medium text-gray-600 flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-purple-500" /> Tanggal
                        </label>
                        <input 
                          type="date" 
                          name="paymentDate" 
                          required 
                          className="w-full glass-input" 
                          defaultValue={new Date().toISOString().split('T')[0]} 
                        />
                      </div>
                      <div>
                      <label className="text-sm font-medium text-gray-600 flex items-center gap-2 mb-2">
                        <Hash className="w-4 h-4 text-amber-500" /> Metode
                        </label>
                        <select name="paymentMethod" required className="w-full glass-input">
                          <option value="Tunai">Tunai</option>
                          <option value="Transfer">Transfer</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      className="btn-primary w-full flex items-center justify-center gap-2 py-4 mt-4 shadow-xl shadow-blue-500/20"
                    >
                      <Save className="w-5 h-5" />
                      Lanjutkan
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-6">
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-6 text-center">
                    <p className="text-sm text-gray-500 mb-2">Anda akan mencatat setoran sebesar</p>
                    <p className="text-4xl font-black text-emerald-400 mb-2">{formatCurrency(numAmount)}</p>
                    <p className="text-sm text-gray-500">Untuk nasabah <strong className="text-gray-900">{loan.borrowerName}</strong></p>
                  </div>

                  <div className="space-y-3 p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm">
                    <div className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Metode</span>
                      <span className="font-bold">{formDataPayload?.get("paymentMethod")?.toString()}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-100 pb-2">
                      <span className="text-gray-500">Jenis Pembayaran</span>
                      <span className="font-bold text-amber-500">
                        {paymentType === "INTEREST" ? "Hanya Bunga" : paymentType === "PRINCIPAL" ? "Pelunasan Pokok" : "Angsuran Tetap"}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-gray-500">Sisa Saldo Setelah Ini</span>
                      <span className="font-bold text-blue-600">
                        {paymentType === "INTEREST" ? formatCurrency(loan.remainingBalance) : formatCurrency(loan.remainingBalance - numAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-8">
                    <button 
                      onClick={() => setIsConfirming(false)}
                      disabled={isLoading}
                      className="flex-1 py-3 px-4 rounded-xl font-bold bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 transition-colors disabled:opacity-50"
                    >
                      Batal
                    </button>
                    <button 
                      onClick={handleFinalSubmit}
                      disabled={isLoading}
                      className="flex-1 py-3 px-4 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5" />
                      )}
                      {isLoading ? "Menyimpan..." : "Ya, Simpan"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
