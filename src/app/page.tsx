import { getAllPatients, getTotalCount, getWeeklyReport } from "@/lib/patients";
import ClinicApp from "@/components/ClinicApp";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [patients, weeklyReport, totalRecords] = await Promise.all([
    getAllPatients(),
    getWeeklyReport(),
    getTotalCount(),
  ]);

  return (
    <ClinicApp
      initialPatients={patients}
      initialWeeklyReport={weeklyReport}
      initialTotalRecords={totalRecords}
    />
  );
}
