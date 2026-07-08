export function formatNumber(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

export function formatScore(value: number): string {
  return value.toFixed(1);
}

/** Coarse quality tier used to colour scores and percentiles consistently. */
export type Tier = "elite" | "strong" | "average" | "weak";

export function percentileTier(percentile: number): Tier {
  if (percentile >= 80) return "elite";
  if (percentile >= 60) return "strong";
  if (percentile >= 40) return "average";
  return "weak";
}

export const TIER_TEXT: Record<Tier, string> = {
  elite: "text-emerald-400",
  strong: "text-lime-400",
  average: "text-amber-400",
  weak: "text-slate-400",
};

export const TIER_BG: Record<Tier, string> = {
  elite: "bg-emerald-500",
  strong: "bg-lime-500",
  average: "bg-amber-500",
  weak: "bg-slate-500",
};
