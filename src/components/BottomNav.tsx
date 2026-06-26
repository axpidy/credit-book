"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { prefetchData } from "@/hooks/useClientData";
import { getCachedDashboardStats } from "@/app/dashboard/actions";
import { getCachedLoans } from "@/app/loans/actions";
import { getCachedBorrowers } from "@/app/borrowers/actions";
import { getReportData } from "@/app/reports/actions";
import { getActivities } from "@/app/activities/actions";
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  FileText, 
  Activity 
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { icon: LayoutDashboard, label: "Beranda", href: "/dashboard" },
  { icon: Users, label: "Nasabah", href: "/borrowers" },
  { icon: Wallet, label: "Pinjaman", href: "/loans" },
  { icon: FileText, label: "Laporan", href: "/reports" },
  { icon: Activity, label: "Aktivitas", href: "/activities" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-t border-gray-200 dark:border-gray-700 px-2 pb-safe shadow-lg">
      <div className="flex items-center justify-around h-16">
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
                onMouseEnter={() => {
                  if (item.href === '/dashboard') prefetchData('dashboard-stats', getCachedDashboardStats);
                  else if (item.href === '/loans') prefetchData('loans-list', getCachedLoans);
                  else if (item.href === '/borrowers') prefetchData('borrowers-list', getCachedBorrowers);
                  else if (item.href === '/reports') prefetchData('reports-data', getReportData);
                  else if (item.href === '/activities') prefetchData('activities-data', getActivities);
                }}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all relative",
                isActive ? "text-blue-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              )}
            >
              {isActive && (
                <div className="absolute -top-[1px] inset-x-4 h-[2px] bg-blue-500 rounded-full" />
              )}
              <item.icon className={cn("w-5 h-5", isActive && "scale-110 transition-transform")} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
