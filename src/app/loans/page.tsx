import type { Metadata } from "next";
import { getLoans } from "./actions";
import LoanClient from "./LoanClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Pinjaman - KelolaKas",
  description: "Kelola data kontrak pinjaman, pantau angsuran, dan audit transaksi nasabah",
};

export default async function LoansPage() {
  const { loans, nextCursor } = await getLoans();

  return <LoanClient initialData={{ loans, nextCursor }} />;
}