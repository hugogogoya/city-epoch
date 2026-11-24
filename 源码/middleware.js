import { NextResponse } from "next/server";

const PUBLIC = ["/login", "/api/auth", "/avatars", "/uploads", "/_next", "/favicon"];

export function middleware(req) {
  const { pathname } = req.nextUrl;

  if (PUBLIC.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const sid = req.cookies.get("ce_sid")?.value;
  if (!sid) {
    const url = new URL("/login", req.url);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
