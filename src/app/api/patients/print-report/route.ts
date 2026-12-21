import { NextRequest, NextResponse } from "next/server";
import { getAllPatients, getWeeklyDetails } from "@/lib/patients";
import { formatDateTime } from "@/lib/dates";

function escapeHtml(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(request: NextRequest) {
  const week = request.nextUrl.searchParams.get("week");
  const patients = week ? await getWeeklyDetails(week) : await getAllPatients();

  const generated = formatDateTime(new Date().toISOString());
  const reportType = week ? `Weekly Report (Week ${escapeHtml(week)})` : "All Patients";

  const rows = patients
    .map(
      (p, index) => `<tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(p.studentNo)}</td>
                <td>${escapeHtml(p.fullName)}</td>
                <td>${escapeHtml(p.age)}</td>
                <td>${escapeHtml(p.gender)}</td>
                <td>${escapeHtml(p.contactNo)}</td>
                <td>${escapeHtml(p.address)}</td>
                <td>${escapeHtml(p.guardianName)}</td>
                <td>${escapeHtml(p.sectionCourse)}</td>
                <td>${escapeHtml(p.healthCondition)}</td>
                <td>${escapeHtml(p.remarks)}</td>
                <td>${formatDateTime(p.createdAt)}</td>
            </tr>`
    )
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Patient Report - Print</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #0d9488; padding-bottom: 15px; }
        .header h1 { color: #0d9488; font-size: 24px; margin-bottom: 5px; }
        .header p { color: #666; font-size: 14px; }
        .info { margin-bottom: 20px; }
        .info p { margin-bottom: 5px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 10px; }
        th { background: #0d9488; color: white; padding: 6px 6px; text-align: left; font-size: 10px; }
        td { padding: 5px 6px; border-bottom: 1px solid #ddd; word-break: break-word; }
        tr:nth-child(even) { background: #f9fafb; }
        .footer { margin-top: 20px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #ddd; padding-top: 10px; }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
            table { font-size: 9px; }
            th, td { padding: 4px 5px; }
        }
    </style>
</head>
<body>
    <div class="no-print" style="margin-bottom: 15px;">
        <button onclick="window.print()" style="padding: 8px 16px; background: #0d9488; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px;">🖨️ Print Report</button>
        <button onclick="window.close()" style="padding: 8px 16px; background: #6b7280; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; margin-left: 10px;">Close</button>
    </div>

    <div class="header">
        <h1>🏥 Student Demography Information</h1>
        <p>Clinic Patient Record System - Patient Report</p>
    </div>

    <div class="info">
        <p><strong>Date Generated:</strong> ${generated}</p>
        <p><strong>Report Type:</strong> ${reportType}</p>
        <p><strong>Total Records:</strong> ${patients.length}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>No.</th>
                <th>Student No.</th>
                <th>Full Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Contact No.</th>
                <th>Address</th>
                <th>Guardian</th>
                <th>Section/Course</th>
                <th>Health Condition</th>
                <th>Remarks</th>
                <th>Date Added</th>
            </tr>
        </thead>
        <tbody>
            ${rows}
        </tbody>
    </table>

    <div class="footer">
        <p>This report was generated automatically by the Clinic Patient Record System.</p>
    </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
