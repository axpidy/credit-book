"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Borrower } from "../BorrowerClient";

interface BorrowerDeleteModalProps {
  selectedBorrower: Borrower | null;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function BorrowerDeleteModal({ 
  selectedBorrower, 
  isLoading, 
  onConfirm, 
  onCancel 
}: BorrowerDeleteModalProps) {
  if (!selectedBorrower) return null;

  return (
    <>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70]"
      onClick={onCancel}
    />
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 pointer-events-none"
    >
      <div className="w-full max-w-lg glass-card p-6 md:p-8 relative max-h-[90vh] overflow-y-auto pointer-events-auto shadow-2xl border-gray-300 dark:border-gray-600">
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
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button 
              onClick={onConfirm}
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
      </div>
    </motion.div>
    </>
  );
}