import { generateForDrop } from "@/modules/marketing/generate";

export const dynamic = "force-dynamic";

export default function MarketingPage() {
  const kits = generateForDrop();

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h1 className="page">✨ Marketing</h1>
        <span className="pill live dot mono">GROWTH</span>
      </div>
      <p className="lede">
        Copy-paste social captions, hashtags, and a launch email for each product in the
        drop — written in UKSC brand voice (confident, British, price-proud). Mirrors the{" "}
        <span className="mono">new-drop-campaign</span> and <span className="mono">social-content</span> skills.
      </p>

      <div className="banner">
        <b>{kits.length} product{kits.length === 1 ? "" : "s"} ready to promote.</b>{" "}
        Content is generated from your published drop — approve more on the Products page
        to expand it. Paste captions into Instagram/TikTok and the email into Shopify Email.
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

            <div style={{ marginTop: 14, fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Launch email
            </div>
            <div className="copybox"><b>Subject:</b> {k.emailSubject}{"\n\n"}{k.emailBody}</div>
          </div>
        ))}
      </div>
    </>
  );
}
