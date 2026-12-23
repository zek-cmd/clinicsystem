import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const { id } = await context.params;
  const adminId = Number(id);
  if (!Number.isInteger(adminId) || adminId <= 0) {
    return NextResponse.json({ error: "Unknown account." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  }

  const target = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!target) {
    return NextResponse.json({ error: "Unknown account." }, { status: 404 });
  }

  const data: {
    username?: string;
    password?: string;
    fullName?: string | null;
    role?: string;
    isActive?: boolean;
  } = {};

  if (body.username !== undefined) {
    const username = String(body.username).trim();
    if (username.length < 3) {
      return NextResponse.json(
        { error: "Username must be at least 3 characters." },
        { status: 400 },
      );
    }
    if (username !== target.username) {
      const taken = await prisma.admin.findUnique({ where: { username } });
      if (taken) {
        return NextResponse.json(
          { error: "That username is already taken." },
          { status: 409 },
        );
      }
    }
    data.username = username;
  }

  if (body.password !== undefined && String(body.password).length > 0) {
    const password = String(body.password);
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 },
      );
    }
    data.password = hashPassword(password);
  }

  if (body.fullName !== undefined) {
    const fullName = String(body.fullName).trim();
    data.fullName = fullName || null;
  }

  if (body.role !== undefined) {
    data.role = String(body.role).trim() || "staff";
  }

  if (body.isActive !== undefined) {
    const nextActive = Boolean(body.isActive);
    // Never lock out the last active account.
    if (!nextActive && target.isActive) {
      const activeCount = await prisma.admin.count({ where: { isActive: true } });
      if (activeCount <= 1) {
        return NextResponse.json(
          { error: "This is the only active account, so it cannot be turned off." },
          { status: 400 },
        );
      }
    }
    data.isActive = nextActive;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  }

  const admin = await prisma.admin.update({
    where: { id: adminId },
    data,
    select: { id: true, username: true, fullName: true, role: true, isActive: true, createdAt: true },
  });

  return NextResponse.json({
    ok: true,
    account: { ...admin, createdAt: admin.createdAt.toISOString() },
  });
}
