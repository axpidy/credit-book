import type { Metadata } from "next";
import { getBorrowers } from "./actions";
import BorrowerClient from "./BorrowerClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Nasabah - KelolaKas",
  description: "Kelola data peminjam dan riwayat pinjaman mereka",
};

export default async function BorrowersPage() {
  const { borrowers, nextCursor } = await getBorrowers();
  return <BorrowerClient initialData={{ borrowers, nextCursor }} />;
} 