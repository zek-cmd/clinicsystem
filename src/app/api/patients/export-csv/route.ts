import { NextRequest, NextResponse } from "next/server";
import { getAllPatients, getWeeklyDetails } from "@/lib/patients";
import { formatDateTime, manilaDateStamp } from "@/lib/dates";

function csvCell(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const week = request.nextUrl.searchParams.get("week");
  const patients = week ? await getWeeklyDetails(week) : await getAllPatients();

  const stamp = manilaDateStamp();
  const filename = week
    ? `weekly_report_week_${week}_${stamp}.csv`
    : `all_patients_${stamp}.csv`;

  const header = [
    "Student No.",
    "Full Name",
    "Age",
    "Gender",
    "Contact No.",
    "Address",
    "Guardian Name",
    "Section/Course",
    "Health Condition",
    "Remarks",
    "Date Added",
  ];

  const lines = [header.map(csvCell).join(",")];

  for (const p of patients) {
    lines.push(
      [
        csvCell(p.studentNo),
        csvCell(p.fullName),
        csvCell(p.age),
        csvCell(p.gender),
        csvCell(p.contactNo),
        csvCell(p.address),
        csvCell(p.guardianName),
        csvCell(p.sectionCourse),
        csvCell(p.healthCondition),
        csvCell(p.remarks),
        // Leading tab keeps Excel from turning the date into a number.
        csvCell(`\t${formatDateTime(p.createdAt)}`),
      ].join(",")
    );
  }

  // BOM first, same as the PHP export, so Excel reads UTF-8 correctly.
  const csv = "\uFEFF" + lines.join("\r\n") + "\r\n";

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-cache, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
