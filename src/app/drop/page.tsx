import type { Metadata } from "next";
import { buildCatalog } from "@/modules/catalog/build";
import type { CatalogItem } from "@/modules/catalog/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New in — UK Stylish Club",
  description: "This week's new arrivals at UK Stylish Club.",
};

const STOREFRONT = "https://www.ukstylishclub.com";

// Standalone, shareable catalog page (no admin chrome) — the "Today's Drop" page
// that catalog broadcasts link to. Two products per row, each with photo, caption
// and price.
export default function DropPage() {
  const { items } = buildCatalog();

  return (
    <div className="drop-wrap">
      <style>{css}</style>

      <header className="drop-head">
        <span className="drop-logo">UK<span>SC</span></span>
        <span className="drop-tag">NEW ARRIVALS</span>
      </header>

      <section className="drop-intro">
        <h1>Just landed 👟</h1>
        <p>This week&apos;s new arrivals — sizes going fast. Tap anything to shop it.</p>
      </section>

      {items.length === 0 ? (
        <p className="drop-empty">No new arrivals right now — check back soon.</p>
      ) : (
        <div className="drop-grid">
          {items.map((it) => (
            <Card key={it.id} it={it} />
          ))}
        </div>
      )}

      <div className="drop-cta">
        <a href={STOREFRONT}>Shop the full store →</a>
      </div>

      <footer className="drop-foot">
        UK Stylish Club · <a href={STOREFRONT}>www.ukstylishclub.com</a>
      </footer>
    </div>
  );
}

function Card({ it }: { it: CatalogItem }) {
  const sizes = it.sizes && it.sizes.length ? `${it.sizes[0]}–${it.sizes[it.sizes.length - 1]}` : "";
  const caption = [it.colour, it.collection].filter(Boolean).join(" · ");
  return (
    <a className="drop-card" href={STOREFRONT}>
      {it.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={it.photoUrl} alt={it.title} className="drop-img" />
      ) : (
        <div className="drop-ph">{(it.collection ?? "New in").toUpperCase()}</div>
      )}
      <div className="drop-name">{it.title}</div>
      {caption && <div className="drop-cap">{caption}{sizes ? ` · ${sizes}` : ""}</div>}
      <div className="drop-price">{it.price != null ? `£${it.price.toFixed(2)}` : ""}</div>
    </a>
  );
}

const css = `
.drop-wrap { max-width: 760px; margin: 0 auto; padding: 0 0 40px; background: #fff; min-height: 100vh; color: #141414; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.drop-head { display: flex; align-items: center; justify-content: space-between; background: #111; padding: 20px 24px; }
.drop-logo { color: #fff; font-size: 22px; font-weight: 800; letter-spacing: 2px; }
.drop-logo span { color: #f5f500; }
.drop-tag { color: #9a9a9a; font-size: 12px; letter-spacing: 3px; }
.drop-intro { padding: 26px 24px 6px; }
.drop-intro h1 { margin: 0; font-size: 26px; }
.drop-intro p { margin: 8px 0 0; color: #666; font-size: 15px; line-height: 1.5; }
.drop-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; padding: 20px 24px; }
@media (max-width: 520px) { .drop-grid { grid-template-columns: 1fr; } }
.drop-card { display: block; text-decoration: none; color: inherit; }
.drop-img { width: 100%; height: 260px; object-fit: cover; border-radius: 10px; display: block; }
.drop-ph { width: 100%; height: 260px; border-radius: 10px; background: #111; color: #f5f500; font-size: 13px; font-weight: 700; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; }
.drop-name { font-weight: 700; font-size: 16px; margin: 12px 0 2px; }
.drop-cap { color: #777; font-size: 13px; }
.drop-price { font-weight: 800; font-size: 17px; margin-top: 6px; }
.drop-cta { text-align: center; padding: 14px 24px 8px; }
.drop-cta a { display: inline-block; background: #111; color: #fff; text-decoration: none; font-weight: 700; font-size: 15px; padding: 14px 34px; border-radius: 8px; }
.drop-empty { padding: 40px 24px; color: #888; text-align: center; }
.drop-foot { border-top: 1px solid #eee; margin-top: 24px; padding: 20px 24px; color: #999; font-size: 12px; }
.drop-foot a { color: #999; }
`;
