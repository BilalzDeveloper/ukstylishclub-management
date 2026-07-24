import { generateForDrop } from "@/modules/marketing/generate";
import { buildDropEmail } from "@/modules/marketing/email";

export const dynamic = "force-dynamic";

export default function MarketingPage() {
  const kits = generateForDrop();
  const email = buildDropEmail();

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h1 className="page">✨ Marketing</h1>
        <span className="pill live dot mono">GROWTH</span>
      </div>
      <p className="lede">
        A ready-to-send <b>new-arrivals email</b> for your customers, plus copy-paste
        social captions per product — all in UKSC brand voice. Mirrors the{" "}
        <span className="mono">new-drop-campaign</span> and <span className="mono">social-content</span> skills.
      </p>

      {/* Customer email — new arrivals lookbook */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="head">
          <span className="title">📧 Customer email — new arrivals</span>
          <a className="btn" href="/api/marketing/email" target="_blank" rel="noreferrer">Open full preview ↗</a>
        </div>
        <div className="kv">
          <span className="k">Subject</span>
          <span className="after">{email.subject}</span>
          <span className="k">Preheader</span>
          <span>{email.preheader}</span>
          <span className="k">Products</span>
          <span>{email.productCount} — each with photo, caption, and price</span>
        </div>
        <div style={{ marginTop: 12, border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden", background: "#f4f4f5" }}>
          <iframe
            src="/api/marketing/email"
            title="New arrivals email preview"
            style={{ width: "100%", height: 620, border: "none", display: "block" }}
          />
        </div>
        <div className="banner" style={{ marginTop: 12 }}>
          Product photos come from the Telegram submissions; seeded demo items show a
          branded placeholder. To send: Shopify admin → Marketing → Shopify Email →
          paste the HTML from &ldquo;Open full preview&rdquo; and choose your customer segment.
        </div>
      </div>

      <h2 style={{ fontSize: 15, marginTop: 26, marginBottom: 4 }}>Social captions</h2>
      <div className="banner" style={{ marginTop: 0 }}>
        <b>{kits.length} product{kits.length === 1 ? "" : "s"} ready to promote.</b>{" "}
        Paste captions into Instagram/TikTok. Approve more on the Products page to expand.
      </div>

      {kits.length === 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="desc">Nothing published yet — approve products on the Products page and their campaign kit appears here.</div>
        </div>
      )}

      <div className="queue">
        {kits.map((k) => (
          <div className="draft" key={k.id}>
            <div className="row1">
              <div className="thumb">✨</div>
              <div>
                <div className="name">{k.title}</div>
                <div className="sub mono">
                  {k.productType ?? "product"}{k.price ? ` · £${k.price.toFixed(2)}` : ""}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 12, fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Social captions
            </div>
            {k.captions.map((c, i) => (
              <div className="copybox" key={i}>{c}</div>
            ))}
            <div className="taglist">
              {k.hashtags.map((t) => (
                <span className="tag" key={t}>{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
