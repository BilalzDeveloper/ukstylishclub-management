// Merge and split drafts.
//
// The AI groups photos into products by Telegram album, which gets it wrong two
// ways: several photos of ONE item shot from different angles can land as
// separate drafts (merge fixes that), and photos of DIFFERENT items can land in
// one draft (split fixes that). Both are manager actions in the review queue.
import { randomUUID } from "crypto";
import { listDrafts, getDraft, upsertDraft, setStatus } from "./store";
import type { ProductDraft } from "./types";

/**
 * Merge several drafts into the first one: photos combine (in the given order),
 * sizes/colours union, and the lowest cost price wins. The others are dropped.
 * Returns the surviving draft.
 */
export function mergeDrafts(ids: string[]): ProductDraft | null {
  const drafts = ids
    .map((id) => getDraft(id))
    .filter((d): d is ProductDraft => Boolean(d) && d!.status === "draft");
  if (drafts.length < 2) return null;

  const [primary, ...rest] = drafts;
  const merged: ProductDraft = {
    ...primary,
    photos: drafts.flatMap((d) => d.photos),
    sizes: unique(drafts.flatMap((d) => d.sizes)),
    colours: unique(drafts.flatMap((d) => d.colours)),
    costPrice: lowest(drafts.map((d) => d.costPrice)),
    sellPrice: lowest(drafts.map((d) => d.sellPrice)),
    captionRaw: drafts.map((d) => d.captionRaw).filter(Boolean).join(" | "),
    flags: unique(drafts.flatMap((d) => d.flags)),
    confidence: Math.max(...drafts.map((d) => d.confidence)),
  };
  upsertDraft(merged);

  // Remove the absorbed drafts from the queue.
  for (const d of rest) setStatus(d.id, "rejected", { flags: ["merged into another draft"] });

  return merged;
}

/**
 * Split one draft into several: each photo becomes its own draft. Everything
 * else (vendor, type, sizes, prices) is copied, for the manager to correct.
 */
export function splitDraft(id: string): ProductDraft[] {
  const draft = getDraft(id);
  if (!draft || draft.status !== "draft" || draft.photos.length < 2) return [];

  const parts = draft.photos.map((photo, i) => {
    const part: ProductDraft = {
      ...draft,
      id: i === 0 ? draft.id : randomUUID(),
      photos: [photo],
      suggestedTitle: `${draft.suggestedTitle}${i === 0 ? "" : ` (${i + 1})`}`,
      flags: unique([...draft.flags, "split — check details"]),
    };
    upsertDraft(part);
    return part;
  });
  return parts;
}

/** Drafts eligible to be merged with a given one (other pending drafts). */
export function mergeCandidates(id: string): ProductDraft[] {
  return listDrafts().filter((d) => d.status === "draft" && d.id !== id);
}

function unique<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}
function lowest(xs: (number | null)[]): number | null {
  const nums = xs.filter((n): n is number => n != null);
  return nums.length ? Math.min(...nums) : null;
}
