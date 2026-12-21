import { NextRequest, NextResponse } from "next/server";
import { updatePatient, type PatientInput } from "@/lib/patients";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data: PatientInput = {
      studentNo: body.student_no ?? "",
      fullName: body.full_name,
      age: body.age ? parseInt(body.age, 10) || 0 : 0,
      gender: body.gender ?? "",
      contactNo: body.contact_no ?? "",
      address: body.address ?? "",
      guardianName: body.guardian_name ?? "",
      sectionCourse: body.section_course,
      healthCondition: body.health_condition ?? "",
      remarks: body.remarks ?? "",
    };

    await updatePatient(parseInt(body.id, 10), data);
    return NextResponse.json({ success: true, message: "Patient updated successfully." });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to update patient." });
  }
}
