// Sign-in / sign-out endpoints. A plain HTML form posts here, so the gate works
// without client-side JS and is easy to verify.
import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  createSessionValue,
  passwordMatches,
  sessionMaxAge,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get("password") ?? "");
  const nextRaw = String(form.get("next") ?? "/");
  const next = nextRaw.startsWith("/") ? nextRaw : "/";

  if (!passwordMatches(password)) {
    const url = new URL(`/login?error=1&next=${encodeURIComponent(next)}`, req.url);
    return NextResponse.redirect(url, 303);
  }

  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.cookies.set(SESSION_COOKIE, await createSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionMaxAge,
  });
  return res;
}

export async function DELETE(req: NextRequest) {
  return signOut(req);
}

/** Sign-out via form POST to /api/login?logout=1 */
export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("logout")) return signOut(req);
  return NextResponse.redirect(new URL("/login", req.url), 303);
}

function signOut(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/login", req.url), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
