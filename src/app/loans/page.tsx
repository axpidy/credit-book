import { getLoans } from "./actions";
import LoanClient from "./LoanClient";

export const dynamic = "force-dynamic";

export default async function LoansPage() {
  const { loans, nextCursor } = await getLoans();

  return <LoanClient initialData={{ loans, nextCursor }} />;
}