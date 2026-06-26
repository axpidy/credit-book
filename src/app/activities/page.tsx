import { getActivities } from "./actions";
import ActivityClient from "./ActivityClient";

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const initialActivities = await getActivities();

  return <ActivityClient initialActivities={initialActivities} />;
}
