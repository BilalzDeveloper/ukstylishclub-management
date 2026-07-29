// Password gate for the console. One shared password (APP_PASSWORD) → a signed,
// httpOnly session cookie. Deliberately simple: this protects a single-operator
// admin tool, not a multi-user product.
//
// Uses Web Crypto (not node:crypto) because the middleware that verifies sessions
// runs in the Edge runtime, where Node built-ins are unavailable.
//
// If APP_PASSWORD is unset the console runs OPEN (demo mode) — safe only while no
// live tokens are configured. See docs/deploy.md.

export const SESSION_COOKIE = "uksc_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days
export const sessionMaxAge = MAX_AGE_SECONDS;

export function gateEnabled(): boolean {
  return Boolean(process.env.APP_PASSWORD);
}

/** Constant-time string compare (no early exit on first mismatch). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function passwordMatches(input: string): boolean {
  const expected = process.env.APP_PASSWORD ?? "";
  if (!expected) return false;
  return safeEqual(input, expected);
}

async function sign(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(process.env.APP_PASSWORD ?? ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Cookie value: <expiryMs>.<hmac(expiryMs)> — verifiable without storage. */
export async function createSessionValue(now: number = Date.now()): Promise<string> {
  const expiry = now + MAX_AGE_SECONDS * 1000;
  return `${expiry}.${await sign(String(expiry))}`;
}

export async function sessionValid(
  value: string | undefined,
  now: number = Date.now(),
): Promise<boolean> {
  if (!value) return false;
  const [expiryStr, mac] = value.split(".");
  if (!expiryStr || !mac) return false;
  const expiry = Number(expiryStr);
  if (!Number.isFinite(expiry) || expiry < now) return false;
  return safeEqual(mac, await sign(expiryStr));
}
