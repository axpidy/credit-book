import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk - KelolaKas",
  description: "Masuk ke panel admin KelolaKas",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
