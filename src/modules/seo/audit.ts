// Product SEO audit. Mirrors the seo-refresh skill's logic in the app: flag titles
// that lead with an internal vendor code (bad for search / Google Shopping) and
// missing meta, then propose a customer-facing title + meta description.
import { listDrafts } from "@/modules/onboarding/store";
import { VENDORS } from "@/config/catalog";

export interface SeoRow {
  id: string;
  currentTitle: string;
  productType: string | null;
  price: number | null;
  issues: string[];
  proposedTitle: string;
  proposedMeta: string;
}

const STORE = "UK Stylish Club";

export function auditSeo(): SeoRow[] {
  return listDrafts()
    .filter((d) => d.status === "published")
    .map((d) => {
      const issues: string[] = [];
      const leadsWithVendor = VENDORS.some((v) =>
        d.suggestedTitle.toLowerCase().startsWith(v.toLowerCase() + " "),
      );
      if (leadsWithVendor) issues.push("vendor code leads title");
      if (!d.colours.length) issues.push("no colour in title");
      issues.push("missing meta description"); // not stored/synced yet

      const type = d.productType ?? "menswear";
      const colour = d.colours[0];
      const proposedTitle = [
        `Men's ${type}`,
        colour ? `— ${colour}` : "",
        `| ${STORE}`,
      ]
        .filter(Boolean)
        .join(" ");
      const proposedMeta =
        `Shop the ${colour ? colour + " " : ""}${type.toLowerCase()} at ${STORE}` +
        `${d.sellPrice ? ` — £${d.sellPrice.toFixed(2)}` : ""}. Affordable UK menswear, fast delivery.`;

      return {
        id: d.id,
        currentTitle: d.suggestedTitle,
        productType: d.productType,
        price: d.sellPrice,
        issues,
        proposedTitle,
        proposedMeta: proposedMeta.slice(0, 155),
      };
    });
}
