import { NextRequest, NextResponse } from "next/server";
import { deletePatients } from "@/lib/patients";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const ids: number[] = Array.isArray(body.selected_ids)
    ? body.selected_ids.map((id: string | number) => parseInt(String(id), 10))
    : [];

  if (ids.length > 0) {
    await deletePatients(ids);
  }

  return NextResponse.json({ success: true });
}
