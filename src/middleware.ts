import { NextResponse, type NextRequest } from "next/server";
import {AUTH_COOKIE, verifyToken} from "@/lib/jwt";

// Page protection( login required for booking pages)
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const user = token ? await verifyToken(token) : null;

  if (!user) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/admin") && user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/book/:path*", "/my-bookings/:path*", "/admin/:path*"],
};
