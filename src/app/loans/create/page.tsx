import { getBorrowers } from "@/app/borrowers/actions";
import type { Metadata } from "next";
import CreateLoanClient from "./CreateLoanClient";

export const metadata: Metadata = {
  title: "Pinjaman Baru - KelolaKas",
  description: "Terbitkan pinjaman baru untuk nasabah",
};

export default async function CreateLoanPage() {
  const { borrowers } = await getBorrowers();

  return <CreateLoanClient borrowers={borrowers} />;
}
