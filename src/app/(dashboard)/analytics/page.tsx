import ModulePage from "../_components/ModulePage";
import { listUsage, usageTotals, usageSince, averageCostPerCall } from "@/modules/ai-usage/store";

export const dynamic = "force-dynamic";

export default function AnalyticsPage() {
  const total = usageTotals();
  const last30 = usageSince(30);
  const last7 = usageSince(7);
  const perCall = averageCostPerCall();
  const recent = listUsage().slice(0, 12);

  return (
    <>
      <section style={{ marginBottom: 34 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h1 className="page">🤖 AI usage &amp; cost</h1>
          <span className="pill live dot mono">LIVE</span>
        </div>
        <p className="lede">
          What the automation actually costs. Every model call (product
          classification today; payment-proof OCR later) records its tokens and an
          estimated cost in GBP.
        </p>

        <div className="stats">
          <div className="stat">
            <div className="k">Spend — last 30 days</div>
            <div className="v accent">{gbp(last30.costGbp)}</div>
            <div className="n">{last30.calls} call{last30.calls === 1 ? "" : "s"}</div>
          </div>
          <div className="stat">
            <div className="k">Spend — last 7 days</div>
            <div className="v">{gbp(last7.costGbp)}</div>
            <div className="n">{last7.calls} call{last7.calls === 1 ? "" : "s"}</div>
          </div>
          <div className="stat">
            <div className="k">Cost per product</div>
            <div className="v">{perCall ? gbp(perCall) : "—"}</div>
            <div className="n">average across all calls</div>
          </div>
          <div className="stat">
            <div className="k">Tokens — all time</div>
            <div className="v">{fmtTokens(total.totalTokens)}</div>
            <div className="n">
              {fmtTokens(total.inputTokens)} in · {fmtTokens(total.outputTokens)} out
            </div>
          </div>
        </div>

        {total.calls === 0 ? (
          <div className="banner">
            No AI calls recorded yet. Classification currently runs on the free keyword
            heuristic — set <span className="mono">ANTHROPIC_API_KEY</span> to use Claude,
            and every call will be costed here. Prices are the published per-token rates
            converted to GBP, so treat them as close estimates, not an invoice.
          </div>
        ) : (
          <>
            <div className="banner">
              Estimated from published per-token prices converted to GBP — close, but not
              a substitute for your Anthropic invoice.
            </div>
            <h2 style={{ fontSize: 15, marginTop: 24, marginBottom: 4 }}>Recent calls</h2>
            <div className="vtable">
              <div className="vrow vhead mono" style={{ gridTemplateColumns: "1.4fr 1.6fr 1fr 1fr 0.8fr 0.8fr" }}>
                <span>When</span><span>Purpose</span><span>Model</span><span>In</span><span>Out</span><span>Cost</span>
              </div>
              {recent.map((e) => (
                <div className="vrow" key={e.id} style={{ gridTemplateColumns: "1.4fr 1.6fr 1fr 1fr 0.8fr 0.8fr" }}>
                  <span className="vact">{new Date(e.at).toLocaleString("en-GB")}</span>
                  <span>{e.purpose}</span>
                  <span className="vloc">{e.model}</span>
                  <span className="mono">{fmtTokens(e.inputTokens)}</span>
                  <span className="mono">{fmtTokens(e.outputTokens)}</span>
                  <span className="mono" style={{ color: "var(--accent)" }}>{gbp(e.costGbp)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <ModulePage
        moduleId="analytics"
        lede="The numbers that run the business: sales, margin, profit, per-vendor performance, and the catalog → order → proof → delivered funnel."
        spec="src/modules/analytics + src/modules/settlement + docs/business-model.md"
        todaySkill="weekly-sales-report / store-health-check"
        steps={[
          { t: "Sales & margin", d: "Revenue, discounts, returns, and the margin between sell price and vendor cost." },
          { t: "Per-vendor performance", d: "Which vendors sell, their reliability, and payout totals." },
          { t: "Funnel & profit", d: "Conversion at each step and profit snapshots from delivered orders." },
        ]}
      />
    </>
  );
}

function gbp(n: number): string {
  if (n === 0) return "£0.00";
  if (n < 0.01) return `£${n.toFixed(4)}`;
  return `£${n.toFixed(2)}`;
}

function fmtTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}
