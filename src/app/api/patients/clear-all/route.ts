import { NextResponse } from "next/server";
import { clearAllPatients } from "@/lib/patients";

export async function POST() {
  await clearAllPatients();
  return NextResponse.json({ success: true });
}
