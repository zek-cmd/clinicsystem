import { NextRequest, NextResponse } from "next/server";
import { deletePatient, getPatientById } from "@/lib/patients";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const patient = await getPatientById(parseInt(id, 10));
  if (!patient) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ patient });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await deletePatient(parseInt(id, 10));
  return NextResponse.json({ success: true });
}
