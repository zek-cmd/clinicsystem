import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

// Admin accounts are only ever listed or changed by a signed-in admin.

export type AccountRow = {
  id: number;
  username: string;
  fullName: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
};

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const admins = await prisma.admin.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      username: true,
      fullName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  const accounts: AccountRow[] = admins.map((admin) => ({
    id: admin.id,
    username: admin.username,
    fullName: admin.fullName,
    role: admin.role,
    isActive: admin.isActive,
    createdAt: admin.createdAt.toISOString(),
  }));

  return NextResponse.json({ accounts });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  }

  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");
  const fullName = String(body.fullName ?? "").trim();
  const role = String(body.role ?? "staff").trim() || "staff";
  const isActive = body.isActive === undefined ? true : Boolean(body.isActive);

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 },
    );
  }

  if (username.length < 3) {
    return NextResponse.json(
      { error: "Username must be at least 3 characters." },
      { status: 400 },
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 },
    );
  }

  const existing = await prisma.admin.findUnique({ where: { username } });
  if (existing) {
    return NextResponse.json(
      { error: "That username is already taken." },
      { status: 409 },
    );
  }

  const admin = await prisma.admin.create({
    data: {
      username,
      password: hashPassword(password),
      fullName: fullName || null,
      role,
      isActive,
    },
    select: { id: true, username: true, fullName: true, role: true, isActive: true, createdAt: true },
  });

  return NextResponse.json({
    ok: true,
    account: { ...admin, createdAt: admin.createdAt.toISOString() },
  });
}
