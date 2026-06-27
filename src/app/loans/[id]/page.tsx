import type { Metadata } from "next";
import { getLoanById } from "../actions";
import LoanDetailClient from "./LoanDetailClient";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Detail Pinjaman - KelolaKas",
};

export default async function LoanDetailPage({ params }: { params: { id: string } }) {
  const loan = await getLoanById(params.id);

  if (!loan) {
    notFound();
  }

  return <LoanDetailClient loan={loan} />;
}
