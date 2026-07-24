// "New arrivals" customer email — a visual lookbook of the recent drop: each
// product with its photo, a short caption, and the price, in a card grid. This is
// how UKSC actually emails existing customers (not one plain email per product).
// Returns email-client-safe HTML (table layout, inline styles) ready to paste into
// Shopify Email.
import { listDrafts } from "@/modules/onboarding/store";

export interface DropEmail {
  subject: string;
  preheader: string;
  html: string;
  productCount: number;
}

const STOREFRONT = "https://www.ukstylishclub.com";

interface Item {
  title: string;
  caption: string;
  price: string;
  photoUrl: string | null;
  type: string;
}

function items(): Item[] {
  return listDrafts()
    .filter((d) => d.status === "published")
    .map((d) => {
      const type = d.productType ?? "New in";
      const colour = d.colours[0] ? `${d.colours[0]} ` : "";
      return {
        title: d.suggestedTitle,
        caption: `${colour}${type.toLowerCase()}${d.sizes.length ? ` · ${d.sizes[0]}–${d.sizes[d.sizes.length - 1]}` : ""}`,
        price: d.sellPrice ? `£${d.sellPrice.toFixed(2)}` : "",
        photoUrl: d.photos[0]?.url ?? null,
        type,
      };
    });
}

export function buildDropEmail(): DropEmail {
  const list = items();
  const n = list.length;
  const subject = n ? `New in at UKSC — ${n} fresh drop${n === 1 ? "" : "s"}` : "New in at UKSC";
  const preheader = "Just landed: this week's arrivals, live on the site now.";

  const rows: string[] = [];
  for (let i = 0; i < list.length; i += 2) {
    rows.push(
      `<tr>${cell(list[i])}${list[i + 1] ? cell(list[i + 1]) : "<td style=\"width:50%\"></td>"}</tr>`,
    );
  }

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Helvetica,Arial,sans-serif;color:#141414;">
<span style="display:none;visibility:hidden;opacity:0;height:0;width:0;">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:24px 0;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
      <!-- header -->
      <tr><td style="background:#111111;padding:22px 28px;">
        <span style="color:#ffffff;font-size:22px;font-weight:800;letter-spacing:2px;">UK<span style="color:#f5f500;">SC</span></span>
        <span style="color:#9a9a9a;font-size:12px;letter-spacing:3px;float:right;padding-top:8px;">NEW ARRIVALS</span>
      </td></tr>
      <!-- intro -->
      <tr><td style="padding:26px 28px 8px;">
        <h1 style="margin:0;font-size:24px;line-height:1.25;">Just landed 👟</h1>
        <p style="margin:8px 0 0;color:#555;font-size:15px;line-height:1.5;">
          Fresh drops added this week — sizes going fast. Tap anything to shop it.
        </p>
      </td></tr>
      <!-- product grid -->
      <tr><td style="padding:14px 18px 4px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${rows.join("\n") || "<tr><td style=\"padding:20px;color:#888;\">No new arrivals this week.</td></tr>"}
        </table>
      </td></tr>
      <!-- CTA -->
      <tr><td align="center" style="padding:10px 28px 30px;">
        <a href="${STOREFRONT}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 34px;border-radius:8px;">Shop the new drop →</a>
      </td></tr>
      <!-- footer -->
      <tr><td style="background:#fafafa;border-top:1px solid #eee;padding:20px 28px;color:#999;font-size:12px;line-height:1.6;">
        UK Stylish Club · <a href="${STOREFRONT}" style="color:#999;">www.ukstylishclub.com</a><br>
        You're getting this because you've shopped with us. <a href="#" style="color:#999;">Unsubscribe</a>.
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

  return { subject, preheader, html, productCount: n };
}

function cell(it: Item): string {
  const img = it.photoUrl
    ? `<img src="${escapeHtml(it.photoUrl)}" width="264" style="width:100%;max-width:264px;height:200px;object-fit:cover;border-radius:8px;display:block;" alt="${escapeHtml(it.title)}">`
    : `<div style="width:100%;height:200px;border-radius:8px;background:#111;color:#f5f500;font-size:13px;font-weight:700;letter-spacing:1px;text-align:center;line-height:200px;">${escapeHtml(it.type.toUpperCase())}</div>`;
  return `<td width="50%" valign="top" style="padding:10px;">
    <a href="${STOREFRONT}" style="text-decoration:none;color:#141414;">
      ${img}
      <div style="font-weight:700;font-size:15px;margin:10px 0 2px;">${escapeHtml(it.title)}</div>
      <div style="color:#777;font-size:13px;">${escapeHtml(it.caption)}</div>
      <div style="font-weight:800;font-size:16px;margin-top:6px;">${escapeHtml(it.price)}</div>
    </a>
  </td>`;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}
