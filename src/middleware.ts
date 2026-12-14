// Gate every admin route behind the session cookie.
// Public by design: /drop (the customer catalog page), /login, and the Telegram
// webhook (Telegram can't sign in; the route checks its own secret header instead).
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionValid, gateEnabled } from "@/lib/auth";

// /api/login must be public or the sign-in POST is itself redirected to /login.
const PUBLIC_PREFIXES = [
  "/login",
  "/api/login",
  "/api/telegram/webhook",
  "/drop",
  "/_next",
  "/favicon",
  // Phone install: the browser fetches these before anyone signs in.
  "/manifest.webmanifest",
  "/icons/",
];

export async function middleware(req: NextRequest) {
  if (!gateEnabled()) return NextResponse.next(); // demo mode: no password configured

  const { pathname } = req.nextUrl;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return NextResponse.next();

  if (await sessionValid(req.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
