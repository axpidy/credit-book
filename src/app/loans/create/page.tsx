import { getBorrowers } from "@/app/borrowers/actions";
import CreateLoanClient from "./CreateLoanClient";

export default async function CreateLoanPage() {
  const { borrowers } = await getBorrowers();

  return <CreateLoanClient borrowers={borrowers} />;
}
