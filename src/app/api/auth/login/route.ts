import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSession, SESSION_AGE, SESSION_COOKIE } from "@/lib/session";

export async function POST(request: NextRequest) {
  let username = "";
  let password = "";

  try {
    const body = await request.json();
    username = String(body?.username ?? "").trim();
    password = String(body?.password ?? "");
  } catch {
    return NextResponse.json(
      { error: "Please enter your username and password." },
      { status: 400 },
    );
  }

  if (!username || !password) {
    return NextResponse.json(
      { error: "Please enter your username and password." },
      { status: 400 },
    );
  }

  const admin = await prisma.admin.findUnique({ where: { username } });

  // One message for a wrong username and a wrong password, so nobody can
  // use the form to find out which usernames exist.
  const invalid = NextResponse.json(
    { error: "Wrong username or password." },
    { status: 401 },
  );

  if (!admin || !admin.isActive) return invalid;
  if (!verifyPassword(password, admin.password)) return invalid;

  const token = await createSession({
    adminId: admin.id,
    username: admin.username,
    fullName: admin.fullName,
    role: admin.role,
  });

  const response = NextResponse.json({
    ok: true,
    admin: { username: admin.username, fullName: admin.fullName, role: admin.role },
  });

  // Only mark the cookie secure when the request really came in over HTTPS.
  // Basing this on NODE_ENV dropped the cookie on a plain-HTTP production
  // server (npm start on localhost or a LAN address), which sent the user
  // back to the sign-in form in a loop.
  const https =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: SESSION_AGE,
  });

  return response;
}
