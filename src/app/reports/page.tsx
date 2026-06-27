import type { Metadata } from "next";
import { getReportData } from "./actions";
import ReportClient from "./ReportClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Laporan - KelolaKas",
  description: "Laporan keuangan dan transaksi pinjaman",
};

export default async function ReportsPage() {
  const reportData = await getReportData();

  return <ReportClient reportData={reportData} />;
}
