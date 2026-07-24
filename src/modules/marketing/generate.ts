// Marketing content generation. Mirrors the new-drop-campaign / social-content skills
// in the app: turn published products into copy-paste social captions, hashtags, and a
// launch email — in UKSC brand voice (docs/brand-voice.md): confident, British,
// price-proud, emoji-light, no fake scarcity.
import { listDrafts } from "@/modules/onboarding/store";

export interface MarketingKit {
  id: string;
  title: string;
  productType: string | null;
  price: number | null;
  sizes: string[];
  captions: string[];
  hashtags: string[];
  emailSubject: string;
  emailBody: string;
}

const BASE_TAGS = ["#menswearuk", "#ukstreetwear", "#mensfashionuk", "#ootdmen"];

export function generateForDrop(): MarketingKit[] {
  return listDrafts()
    .filter((d) => d.status === "published")
    .map((d) => {
      const type = d.productType ?? "piece";
      const price = d.sellPrice ? `£${d.sellPrice.toFixed(2)}` : "";
      const sizes = d.sizes.length ? d.sizes.join(", ") : "";
      const name = d.suggestedTitle;

      const captions = [
        `New drop: ${name}. ${cap(type)} that actually lasts. ${price}${sizes ? `, sizes ${sizes}` : ""}. Link in bio.`,
        `${name} just landed. Clean, everyday ${type.toLowerCase()} at a price that makes sense — ${price}.`,
        `Restock alert 👀 ${name} back in stock. ${price}, on the site now.`,
      ];

      const hashtags = [...BASE_TAGS, `#${type.toLowerCase().replace(/\s+/g, "")}uk`];

      const emailSubject = `New drop: ${name}${price ? ` from ${price}` : ""}`;
      const emailBody =
        `${name} just landed at UK Stylish Club.\n\n` +
        `${cap(type)} built for everyday wear${price ? `, ${price}` : ""}${sizes ? ` — sizes ${sizes}` : ""}.\n\n` +
        `Shop it: www.ukstylishclub.com\n\n— UKSC`;

      return {
        id: d.id,
        title: name,
        productType: d.productType,
        price: d.sellPrice,
        sizes: d.sizes,
        captions,
        hashtags,
        emailSubject,
        emailBody,
      };
    });
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
