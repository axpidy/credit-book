import { getReportData } from "./actions";
import ReportClient from "./ReportClient";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const reportData = await getReportData();

  return <ReportClient reportData={reportData} />;
}
