"use client";

import { motion } from "framer-motion";
import { X, User, CheckCircle2 } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import type { Borrower } from "../BorrowerClient";

interface BorrowerFormModalProps {
  actionType: "ADD" | "EDIT";
  formValues: { name: string; phone: string; address: string };
  isLoading: boolean;
  selectedBorrower: Borrower | null;
  onChange: (field: string, value: string) => void;
  onConfirm: () => void;
  onBack: () => void;
  onClose: () => void;
}

export default function BorrowerFormModal({ 
  actionType, 
  formValues, 
  isLoading, 
  selectedBorrower,
  onChange, 
  onConfirm, 
  onBack, 
  onClose 
}: BorrowerFormModalProps) {
  const isConfirm = actionType === "EDIT";

  return (
    <>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70]"
      onClick={onClose}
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
            {isConfirm ? "Konfirmasi" : (actionType === "ADD" ? "Tambah Nasabah" : "Edit Nasabah")}
          </h3>
          <button onClick={onClose} aria-label="Tutup" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isConfirm && (
          <form onSubmit={onConfirm} className="space-y-5">
            <div>
              <label htmlFor="name" className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">Nama Lengkap</label>
              <input 
                id="name"
                type="text" 
                required 
                placeholder="Contoh: Budi Santoso"
                className="w-full glass-input" 
                value={formValues.name}
                onChange={(e) => onChange("name", e.target.value)}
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
                onChange={(e) => onChange("phone", e.target.value)}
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
                onChange={(e) => onChange("address", e.target.value)}
              ></textarea>
            </div>
            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 py-4 mt-2">
              Lanjutkan
            </button>
          </form>
        )}

        {isConfirm && (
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
                onClick={onBack}
                disabled={isLoading}
                className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-gray-100 hover:bg-gray-100 border border-gray-200 transition-colors disabled:opacity-50"
              >
                Kembali
              </button>
              <button 
                onClick={onConfirm}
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
      </div>
    </motion.div>
    </>
  );
}