import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";

import SessionWrapper from "@/components/SessionWrapper";
import AppShell from "@/components/AppShell";
import PageTransition from "@/components/PageTransition";
import { ThemeProvider } from "@/hooks/ThemeContext";

const inter = Inter({ subsets: ["latin"], display: "swap", preload: true });

export const metadata: Metadata = {
  title: "KelolaKas - Premium Loan Management",
  description: "Sistem manajemen pinjaman premium dengan Next.js",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.classList.toggle("dark",t==="dark");else if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}})()`
        }} />
      </head>
      <body className={inter.className}>
        <SessionWrapper>
          <ThemeProvider>
            <Toaster 
              position="top-right" 
              toastOptions={{ 
                style: { 
                  background: '#ffffff', 
                  color: '#1e293b', 
                  border: '1px solid rgba(0,0,0,0.08)',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                },
                success: {
                  iconTheme: { primary: '#10b981', secondary: '#f1f5f9' },
                },
                error: {
                  iconTheme: { primary: '#f43f5e', secondary: '#f1f5f9' },
                },
              }} 
            />
            <AppShell>
              <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>}>
                <PageTransition>{children}</PageTransition>
              </Suspense>
            </AppShell>
          </ThemeProvider>
        </SessionWrapper>
      </body>
    </html>
  );
}
