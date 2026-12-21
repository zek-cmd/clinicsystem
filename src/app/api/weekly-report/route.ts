import { NextResponse } from "next/server";
import { getTotalCount, getWeeklyReport } from "@/lib/patients";

export const dynamic = "force-dynamic";

export async function GET() {
  const [weeklyReport, totalRecords] = await Promise.all([
    getWeeklyReport(),
    getTotalCount(),
  ]);
  return NextResponse.json({ weeklyReport, totalRecords });
}
