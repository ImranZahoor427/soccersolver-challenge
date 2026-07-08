import type { FilterOptions, RankingProfile } from "@/types/api";

const PREFERRED_METRICS = ["goals_per90", "xa_per90", "progressive_passes_per90"];
const DEFAULT_WEIGHTS = [0.5, 0.3, 0.2];
export const DEFAULT_MIN_MINUTES = 900;

/** Seed a sensible profile from the available options so the form is never empty. */
export function buildDefaultProfile(filters: FilterOptions): RankingProfile {
  const available = new Set(filters.metrics.map((metric) => metric.key));
  const chosen = PREFERRED_METRICS.filter((key) => available.has(key)).slice(0, 3);
  const seededMetrics = chosen.length > 0 ? chosen : filters.metrics.slice(0, 2).map((m) => m.key);

  return {
    position: filters.positions.includes("Forward") ? "Forward" : filters.positions[0] ?? "",
    age_min: filters.age_min,
    age_max: filters.age_max,
    leagues: [],
    min_minutes: DEFAULT_MIN_MINUTES,
    metrics: seededMetrics.map((key, index) => ({
      key,
      weight: DEFAULT_WEIGHTS[index] ?? 0.25,
    })),
    normalization: "min_max",
    limit: 50,
  };
}
