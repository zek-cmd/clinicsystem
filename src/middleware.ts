import { NextRequest, NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";

// Anything under these paths needs a signed-in admin.
const GUARDED = [
  "/api/patients",
  "/api/weekly-report",
  "/api/accounts",
];

// The login page and the auth routes stay open, plus the static files.
const OPEN = ["/login", "/api/auth"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (OPEN.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return NextResponse.next();
  }

  const isGuarded = GUARDED.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  const session = await readSession(request.cookies.get(SESSION_COOKIE)?.value);

  // API calls get a plain 401; pages get sent to the sign-in form.
  if (!session) {
    if (isGuarded || pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 },
      );
    }

    if (pathname === "/login") return NextResponse.next();

    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Everything except Next's own build files and the public folder.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|img/).*)"],
};
