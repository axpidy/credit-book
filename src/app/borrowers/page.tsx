import { getBorrowers } from "./actions";
import BorrowerClient from "./BorrowerClient";

export const dynamic = "force-dynamic";

export default async function BorrowersPage() {
  const { borrowers, nextCursor } = await getBorrowers();
  return <BorrowerClient initialData={{ borrowers, nextCursor }} />;
} 