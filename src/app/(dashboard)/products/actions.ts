"use server";

import { revalidatePath } from "next/cache";
import { publishDraft, rejectDraft } from "@/modules/onboarding/pipeline";
import { getDraft, upsertDraft } from "@/modules/onboarding/store";
import { mergeDrafts, splitDraft } from "@/modules/onboarding/regroup";
import { collectionForType } from "@/config/catalog";
import { computeSellPrice } from "@/modules/pricing/engine";

export async function approveAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id"));
  await publishDraft(id);
  revalidatePath("/products");
}

export async function rejectAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id"));
  rejectDraft(id);
  revalidatePath("/products");
}

/** Manager corrections to what the AI produced, before publishing. */
export async function saveDraftAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id"));
  const draft = getDraft(id);
  if (!draft) return;

  const str = (k: string) => {
    const v = formData.get(k);
    const s = v == null ? "" : String(v).trim();
    return s.length ? s : null;
  };
  const list = (k: string) =>
    String(formData.get(k) ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  const num = (k: string) => {
    const s = str(k);
    if (s == null) return null;
    const n = Number(s.replace(/[£,\s]/g, ""));
    return Number.isFinite(n) ? n : null;
  };

  const productType = str("productType");
  const collection = collectionForType(productType) ?? draft.collection;
  const costPrice = num("costPrice");

  // If the manager cleared the sell price, re-derive it from the margin rules.
  const sellInput = num("sellPrice");
  const sellPrice =
    sellInput ??
    computeSellPrice(costPrice, {
      vendor: str("vendor"),
      productType,
      collection,
    }).sellPrice;

  upsertDraft({
    ...draft,
    suggestedTitle: str("title") ?? draft.suggestedTitle,
    vendor: str("vendor"),
    productType,
    collection,
    sizes: list("sizes"),
    colours: list("colours"),
    costPrice,
    sellPrice,
    // The manager has reviewed it: clear AI flags and mark it human-verified.
    flags: [],
    confidence: 1,
    pricingNote: sellInput != null ? "set manually" : draft.pricingNote,
  });

  revalidatePath("/products");
}

/** Combine drafts that are actually the same item shot from different angles. */
export async function mergeAction(formData: FormData): Promise<void> {
  const primary = String(formData.get("id"));
  const others = formData.getAll("mergeWith").map(String).filter(Boolean);
  if (others.length) mergeDrafts([primary, ...others]);
  revalidatePath("/products");
}

/** Break one draft into one product per photo, when the AI lumped items together. */
export async function splitAction(formData: FormData): Promise<void> {
  splitDraft(String(formData.get("id")));
  revalidatePath("/products");
}
