import { NextRequest, NextResponse } from "next/server";
import {
  getAllPatients,
  getConditionSummary,
  getSectionSummary,
  getWeeklyDetails,
  searchPatients,
} from "@/lib/patients";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search") ?? "";
  const week = request.nextUrl.searchParams.get("week");

  if (week) {
    const [patients, conditionSummary, sectionSummary] = await Promise.all([
      getWeeklyDetails(week),
      getConditionSummary(week),
      getSectionSummary(week),
    ]);
    return NextResponse.json({ patients, conditionSummary, sectionSummary });
  }

  const patients = search ? await searchPatients(search) : await getAllPatients();
  return NextResponse.json({ patients });
}
