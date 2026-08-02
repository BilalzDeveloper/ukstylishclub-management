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

/**
 * Absolute URL for a redirect, built from the PUBLIC host.
 *
 * Behind a proxy (Render, Fly, any load balancer) `req.url` is the container's
 * internal address — e.g. http://0.0.0.0:10000 — so redirecting relative to it
 * sends the browser somewhere it cannot reach. The forwarded headers carry the
 * host the user actually typed.
 */
function publicUrl(req: NextRequest, path: string): URL {
  const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
  const host =
    req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  return new URL(path, `${proto}://${host}`);
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get("password") ?? "");
  const nextRaw = String(form.get("next") ?? "/");
  const next = nextRaw.startsWith("/") ? nextRaw : "/";

  if (!passwordMatches(password)) {
    return NextResponse.redirect(
      publicUrl(req, `/login?error=1&next=${encodeURIComponent(next)}`),
      303,
    );
  }

  const res = NextResponse.redirect(publicUrl(req, next), 303);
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

/** Sign-out via link to /api/login?logout=1 */
export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("logout")) return signOut(req);
  return NextResponse.redirect(publicUrl(req, "/login"), 303);
}

function signOut(req: NextRequest) {
  const res = NextResponse.redirect(publicUrl(req, "/login"), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
