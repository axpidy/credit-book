"use client";

import Link from "next/link";
import { Home, ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="glass-card p-8 max-w-md w-full text-center animate-fade-in-up">
        <div className="w-20 h-20 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
          <FileQuestion className="w-10 h-10 text-amber-500" />
        </div>
        <h1 className="text-6xl font-black text-gray-900 dark:text-gray-100 mb-2">404</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Halaman yang kamu cari tidak ditemukan.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/dashboard" className="btn-primary px-6 py-3 inline-flex items-center justify-center gap-2">
            <Home className="w-4 h-4" />
            Dashboard
          </Link>
          <button onClick={() => history.back()} className="px-6 py-3 rounded-xl font-bold text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 transition-all inline-flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
        </div>
      </div>
    </div>
  );
}
