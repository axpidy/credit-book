import type { Metadata } from "next";
import { getActivities } from "./actions";
import ActivityClient from "./ActivityClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Aktivitas - KelolaKas",
  description: "Riwayat audit dan log aktivitas sistem",
};

export default async function ActivitiesPage() {
  const initialActivities = await getActivities();

  return <ActivityClient initialActivities={initialActivities} />;
}
