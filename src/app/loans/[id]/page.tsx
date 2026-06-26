import { getLoanById } from "../actions";
import LoanDetailClient from "./LoanDetailClient";
import { notFound } from "next/navigation";

export default async function LoanDetailPage({ params }: { params: { id: string } }) {
  const loan = await getLoanById(params.id);

  if (!loan) {
    notFound();
  }

  return <LoanDetailClient loan={loan} />;
}
