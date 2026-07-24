// Serves the new-arrivals customer email as standalone HTML — for full-page
// preview and for copying into Shopify Email.
import { buildDropEmail } from "@/modules/marketing/email";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = buildDropEmail();
  return new Response(email.html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
