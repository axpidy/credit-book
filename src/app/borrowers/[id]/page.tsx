import { getBorrowerById } from "../actions";
import BorrowerDetailClient from "./BorrowerDetailClient";
import { notFound } from "next/navigation";

export default async function BorrowerDetailPage({ params }: { params: { id: string } }) {
  const borrower = await getBorrowerById(params.id);

  if (!borrower) {
    notFound();
  }

  return <BorrowerDetailClient borrower={borrower} />;
}
