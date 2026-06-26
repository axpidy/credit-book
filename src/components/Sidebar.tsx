"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { prefetchData } from "@/hooks/useClientData";
import { getCachedDashboardStats } from "@/app/dashboard/actions";
import { getCachedLoans } from "@/app/loans/actions";
import { getCachedBorrowers } from "@/app/borrowers/actions";
import { getReportData } from "@/app/reports/actions";
import { getActivities } from "@/app/activities/actions";
import Image from "next/image";
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  Activity,
  LogOut,
  TrendingUp,
  FileText,
  X,
  AlertTriangle,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "Nasabah", href: "/borrowers" },
  { icon: Wallet, label: "Pinjaman", href: "/loans" },
  { icon: FileText, label: "Laporan", href: "/reports" },
  { icon: Activity, label: "Aktivitas", href: "/activities" },
];

export default function Sidebar({ isOpen, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <>
      {/* ── Logout Confirmation Modal ── */}
      {showLogoutConfirm && (
        <>
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] transition-opacity duration-200"
            onClick={() => setShowLogoutConfirm(false)}
          />
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none">
            <div className="w-full max-w-sm glass-card p-7 relative pointer-events-auto transition-all duration-200">
              <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Icon */}
                <div className="flex flex-col items-center text-center mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-rose-500/15 flex items-center justify-center mb-4 border border-rose-500/20">
                    <LogOut className="w-8 h-8 text-rose-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Konfirmasi Logout</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Anda akan keluar dari sistem. Semua sesi aktif akan diakhiri.
                  </p>
                </div>

                {/* User Info */}
                {session && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 mb-6">
                    <div className="w-9 h-9 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-500 text-sm uppercase flex-shrink-0">
                      {(session.user?.name ?? "A").charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {session.user?.name ?? "Admin"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {session.user?.email ?? ""}
                      </p>
                    </div>
                  </div>
                )}

                {/* Warning note */}
                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/8 border border-amber-500/15 mb-6">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-600/80 leading-relaxed">
                    Pastikan semua data sudah tersimpan sebelum keluar.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    disabled={isLoggingOut}
                    className="flex-1 py-3 px-4 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 transition-colors disabled:opacity-50 text-sm"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex-1 py-3 px-4 rounded-xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                  >
                    {isLoggingOut ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Keluar...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-4 h-4" />
                        Ya, Keluar
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}


      {/* ── Sidebar ── */}
      <div className={cn(
        "fixed inset-y-0 right-0 lg:left-0 z-50 w-72 lg:w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-l lg:border-r border-gray-200 dark:border-gray-700 flex flex-col p-6 shrink-0 transition-transform duration-300 lg:static lg:translate-x-0 shadow-lg",
        isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      )}>
        <div className="flex items-center justify-between mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-indigo-600/10 rounded-xl flex items-center justify-center shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <Image 
                src="/logo.png" 
                alt="Logo" 
                width={40} 
                height={40} 
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-500">
              KelolaKas
            </h1>
          </div>
          <button onClick={onClose} aria-label="Tutup sidebar" className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-2 hidden lg:block">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                onMouseEnter={() => {
                  if (item.href === '/dashboard') prefetchData('dashboard-stats', getCachedDashboardStats);
                  else if (item.href === '/loans') prefetchData('loans-list', getCachedLoans);
                  else if (item.href === '/borrowers') prefetchData('borrowers-list', getCachedBorrowers);
                  else if (item.href === '/reports') prefetchData('reports-data', getReportData);
                  else if (item.href === '/activities') prefetchData('activities-data', getActivities);
                }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative",
                  isActive 
                    ? "bg-blue-500/10 text-blue-600" 
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
              >
                {isActive && (
                  <div
                    className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full"
                  />
                )}
                <item.icon className={cn("w-5 h-5", isActive ? "text-blue-600" : "group-hover:scale-110 transition-transform")} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
          <div className="px-4 py-2">
            <ThemeToggle />
          </div>
          {session && (
            <div className="px-4 py-3 mb-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Login sebagai</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{session.user?.name ?? "Admin"}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{session.user?.email ?? ""}</p>
            </div>
          )}
          <Link
            href="/profile"
            onClick={onClose}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          >
            <User className="w-5 h-5" />
            <span className="font-medium">Profile</span>
          </Link>
          <button 
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
