// AI usage + cost tracking. Every model call records tokens and an estimated GBP
// cost, so the running cost of the automation is visible rather than a surprise
// on the bill.
import { loadCollection, saveCollection } from "@/lib/persist";

export interface UsageEvent {
  id: string;
  at: string; // ISO
  model: string;
  purpose: string; // e.g. "product classification"
  inputTokens: number;
  outputTokens: number;
  costGbp: number;
}

// Published per-million-token prices (USD), converted to GBP at a fixed rate so
// figures stay stable. Update when pricing or the rate moves materially.
const USD_TO_GBP = 0.78;
const PRICES_USD_PER_MTOK: Record<string, { in: number; out: number }> = {
  "claude-sonnet-5": { in: 3, out: 15 },
  "claude-opus-5": { in: 15, out: 75 },
  "claude-haiku-4-5-20251001": { in: 1, out: 5 },
};
const FALLBACK = { in: 3, out: 15 };

export function estimateCostGbp(model: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES_USD_PER_MTOK[model] ?? FALLBACK;
  const usd = (inputTokens / 1_000_000) * p.in + (outputTokens / 1_000_000) * p.out;
  return usd * USD_TO_GBP;
}

const g = globalThis as unknown as { __uksc_usage?: UsageEvent[] };
const events: UsageEvent[] = (g.__uksc_usage ??= loadCollection<UsageEvent>("ai-usage") ?? []);

export function recordUsage(e: Omit<UsageEvent, "id" | "at" | "costGbp">): UsageEvent {
  const event: UsageEvent = {
    ...e,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    at: new Date().toISOString(),
    costGbp: estimateCostGbp(e.model, e.inputTokens, e.outputTokens),
  };
  events.push(event);
  saveCollection("ai-usage", events);
  return event;
}

export function listUsage(): UsageEvent[] {
  return [...events].sort((a, b) => b.at.localeCompare(a.at));
}

export interface UsageSummary {
  calls: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costGbp: number;
}

function summarise(list: UsageEvent[]): UsageSummary {
  return list.reduce<UsageSummary>(
    (acc, e) => ({
      calls: acc.calls + 1,
      inputTokens: acc.inputTokens + e.inputTokens,
      outputTokens: acc.outputTokens + e.outputTokens,
      totalTokens: acc.totalTokens + e.inputTokens + e.outputTokens,
      costGbp: acc.costGbp + e.costGbp,
    }),
    { calls: 0, inputTokens: 0, outputTokens: 0, totalTokens: 0, costGbp: 0 },
  );
}

export function usageTotals(): UsageSummary {
  return summarise(events);
}

export function usageSince(days: number): UsageSummary {
  const cutoff = Date.now() - days * 86_400_000;
  return summarise(events.filter((e) => Date.parse(e.at) >= cutoff));
}

/** Average cost of onboarding one product, for per-drop budgeting. */
export function averageCostPerCall(): number {
  const t = usageTotals();
  return t.calls ? t.costGbp / t.calls : 0;
}
