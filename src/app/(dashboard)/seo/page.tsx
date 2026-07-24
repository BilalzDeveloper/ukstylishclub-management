import { auditSeo } from "@/modules/seo/audit";

export const dynamic = "force-dynamic";

export default function SeoPage() {
  const rows = auditSeo();
  const flagged = rows.filter((r) => r.issues.length > 0).length;

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h1 className="page">🔎 SEO</h1>
        <span className="pill live dot mono">GROWTH</span>
      </div>
      <p className="lede">
        Product titles and meta as search engines see them. Titles that lead with an
        internal vendor code read the code as the brand and underperform — especially
        in Google Shopping. Below is the audit and a proposed customer-facing rewrite.
      </p>

      <div className="banner">
        <b>{rows.length} published product{rows.length === 1 ? "" : "s"}, {flagged} with SEO issues.</b>{" "}
        Applying rewrites live needs a Shopify token; for now this mirrors the{" "}
        <span className="mono">seo-refresh</span> skill so you can review the before/after.
      </div>

      {rows.length === 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="desc">Nothing published yet — approve products on the Products page to audit them here.</div>
        </div>
      )}

      <div className="queue">
        {rows.map((r) => (
          <div className="draft" key={r.id}>
            <div className="row1">
              <div className="thumb">🔎</div>
              <div>
                <div className="name">{r.productType ?? "Product"}</div>
                <div className="sub mono">£{r.price?.toFixed(2) ?? "—"}</div>
              </div>
              <div className="spacer" />
              {r.issues.map((i) => (
                <span className="flag" key={i} style={{ marginLeft: 6 }}>⚠ {i}</span>
              ))}
            </div>
            <div className="kv">
              <span className="k">Title now</span>
              <span className="before">{r.currentTitle}</span>
              <span className="k">Proposed title</span>
              <span className="after">{r.proposedTitle}</span>
              <span className="k">Proposed meta</span>
              <span className="after">{r.proposedMeta}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
