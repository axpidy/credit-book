import type { Metadata } from "next";
import { getBorrowerById } from "../actions";
import BorrowerDetailClient from "./BorrowerDetailClient";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Detail Nasabah - KelolaKas",
};

export default async function BorrowerDetailPage({ params }: { params: { id: string } }) {
  const borrower = await getBorrowerById(params.id);

  if (!borrower) {
    notFound();
  }

  return <BorrowerDetailClient borrower={borrower} />;
}
