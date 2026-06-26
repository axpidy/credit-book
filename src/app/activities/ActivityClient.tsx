"use client";

import { useState, useEffect } from "react";
import { 
  Activity, 
  Banknote, 
  Calendar, 
  UserPlus, 
  UserMinus, 
  UserCog, 
  PlusCircle, 
  Trash2, 
  RefreshCcw,
  Search,
  Filter,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getActivities, clearOldLogs } from "./actions";
import EmptyState from "@/components/EmptyState";
import toast from "react-hot-toast";
import { formatDate } from "@/lib/utils";

import type { ActivityItem } from "@/types";

export default function ActivityClient({ initialActivities }: { initialActivities: ActivityItem[] }) {
  const [activities, setActivities] = useState(initialActivities);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleFilter = async () => {
    setIsLoading(true);
    try {
      const data = await getActivities({ startDate, endDate });
      setActivities(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetFilter = async () => {
    setStartDate("");
    setEndDate("");
    setIsLoading(true);
    try {
      const data = await getActivities();
      setActivities(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearLogs = async () => {
    setIsConfirmOpen(false);
    setIsLoading(true);
    const toastId = toast.loading("Menghapus log lama...");
    try {
      const res = await clearOldLogs();
      if (res.success) {
        toast.success(`Berhasil menghapus ${res.count} log lama.`, { id: toastId });
        resetFilter(); // Refresh data
      } else {
        toast.error("Gagal menghapus log.", { id: toastId });
      }
    } catch (error) {
      toast.error("Terjadi kesalahan.", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const getIcon = (type: string) => {
    if (type.includes("BORROWER_CREATE")) return <UserPlus className="w-5 h-5" />;
    if (type.includes("BORROWER_UPDATE")) return <UserCog className="w-5 h-5" />;
    if (type.includes("BORROWER_DELETE")) return <UserMinus className="w-5 h-5" />;
    if (type.includes("LOAN_CREATE")) return <PlusCircle className="w-5 h-5" />;
    if (type.includes("PAYMENT_CREATE")) return <Banknote className="w-5 h-5" />;
    if (type.includes("DELETE")) return <Trash2 className="w-5 h-5" />;
    return <Activity className="w-5 h-5" />;
  };

  const getColors = (type: string) => {
    if (type.includes("CREATE")) return "bg-emerald-500/20 text-emerald-500 border-emerald-500/30";
    if (type.includes("DELETE")) return "bg-rose-500/20 text-rose-500 border-rose-500/30";
    if (type.includes("UPDATE")) return "bg-blue-500/20 text-blue-600 border-blue-500/30";
    return "bg-amber-500/20 text-amber-500 border-amber-500/30";
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <AnimatePresence>
        {isConfirmOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70]"
              onClick={() => !isLoading && setIsConfirmOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[80] flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="w-full max-w-md glass-card p-6 md:p-8 relative pointer-events-auto shadow-2xl border-gray-300 text-center">
                <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto border border-rose-500/30 mb-6">
                  <Trash2 className="w-10 h-10 text-rose-500" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Bersihkan Log Lama?</h3>
                <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-8">
                  Apakah Anda yakin ingin menghapus permanen semua log aktivitas yang berumur lebih dari <strong className="text-gray-800 dark:text-gray-100">1 bulan</strong>? Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => setIsConfirmOpen(false)}
                    disabled={isLoading}
                    className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleClearLogs}
                    disabled={isLoading}
                    className="flex-1 py-3.5 px-4 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    Ya, Bersihkan
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 -mt-2 md:mt-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight">Log Aktivitas</h1>
          <p className="hidden md:block text-gray-500 dark:text-gray-400 mt-1">Riwayat lengkap audit sistem yang tersimpan permanen.</p>
        </div>
        <button 
          onClick={() => setIsConfirmOpen(true)}
          disabled={isLoading}
          className="btn-primary bg-rose-600 hover:bg-rose-700 shadow-xl shadow-rose-500/20 text-white py-3.5 px-6 flex items-center justify-center gap-2"
        >
          <Trash2 className="w-5 h-5" />
          <span className="font-bold">Bersihkan Log (1 Bulan+)</span>
        </button>
      </div>

      {/* Filter Bar - Modernized */}
      <div className="glass-card p-4 md:p-6 shadow-xl">
        <div className="grid grid-cols-2 md:flex md:items-end gap-3 md:gap-4">
          <div className="col-span-1 flex-1">
            <label htmlFor="filter-start-date" className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase mb-2 block tracking-widest">Dari Tanggal</label>
            <input 
              type="date" 
              id="filter-start-date"
  className="w-full glass-input text-xs py-3 px-3 bg-gray-50 dark:bg-gray-800/50"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="col-span-1 flex-1">
            <label htmlFor="filter-end-date" className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase mb-2 block tracking-widest">Sampai</label>
            <input 
              type="date" 
              id="filter-end-date"
  className="w-full glass-input text-xs py-3 px-3 bg-gray-50 dark:bg-gray-800/50"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="col-span-2 md:flex gap-2 mt-2 md:mt-0">
            <button 
              onClick={handleFilter}
              disabled={isLoading}
              className="w-full md:w-auto btn-primary flex items-center justify-center gap-2 py-3 px-6 active:scale-95 shadow-lg shadow-blue-500/20"
            >
              {isLoading ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Filter className="w-4 h-4" />}
              <span className="font-bold">Filter</span>
            </button>
            <button 
              onClick={resetFilter}
              disabled={isLoading}
              className="hidden md:flex p-3 glass-card hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 active:scale-90"
              title="Reset Filter"
            >
              <RefreshCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="glass-card p-6 md:p-10 relative">
        <div className="space-y-12">
          {activities.length === 0 ? (
            <EmptyState icon={Activity} title="Belum Ada Aktivitas" description="Aktivitas akan muncul saat ada perubahan data." />
          ) : (
            activities.map((activity, index) => (
              <motion.div 
                key={activity.id} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative flex gap-4 md:gap-8 group"
              >
                {/* Timeline Line */}
                {index !== activities.length - 1 && (
                  <div className="absolute left-6 md:left-7 top-14 bottom-[-3rem] w-px bg-gradient-to-b from-gray-200 via-gray-100 to-transparent" />
                )}
                
                {/* Icon Container */}
                <div className={`relative z-10 w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-xl border ${getColors(activity.type)}`}>
                  {getIcon(activity.type)}
                  {index === 0 && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-black"></span>
                    </span>
                  )}
                </div>

                {/* Content Card */}
                <div className="flex-1 glass-card p-5 md:p-6 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-all relative overflow-hidden group-hover:translate-x-1 border-gray-100 dark:border-gray-700">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-black text-sm md:text-xl text-gray-900 dark:text-gray-100 uppercase tracking-tight">{activity.title}</h4>
                        <span className={`text-[8px] md:text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${
                          activity.action === 'DELETE' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 
                          activity.action === 'CREATE' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                        }`}>
                          {activity.action}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full border border-gray-100 dark:border-gray-700 whitespace-nowrap">
                        {new Date(activity.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    
                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                      {activity.description.split(/(\d+[\d.]*)/g).map((part: string, i: number) => 
                        /\d+[\d.]*/.test(part) ? <strong key={i} className="text-gray-800 dark:text-gray-100 font-black">{part}</strong> : part
                      )}
                    </p>

                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center gap-1.5 text-[9px] font-black text-gray-600 dark:text-gray-300 uppercase tracking-widest">
                        <Calendar className="w-3 h-3" />
                        {formatDate(activity.date)}
                      </div>
                      <div className="flex items-center gap-1.5 text-[9px] font-black text-blue-500 bg-blue-500/5 px-2 py-1 rounded-lg border border-blue-500/10 uppercase tracking-tighter">
                        <UserCog className="w-3 h-3" />
                        <span>{activity.user}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Card glow effect */}
                  <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-gray-100/20 blur-3xl rounded-full" />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
