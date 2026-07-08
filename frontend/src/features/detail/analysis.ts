import type { MetricComparison, RankingProfile } from "@/types/api";
import { effectiveWeightPercent } from "@/features/profile/weights";

export const MATCH_THRESHOLD = 60;

const DEFAULT_RADAR_KEYS = [
  "goals_per90",
  "xa_per90",
  "key_passes_per90",
  "progressive_passes_per90",
  "tackles_per90",
  "interceptions_per90",
];

/** Metrics to plot on the radar: the profile's metrics when set, else a balanced default. */
export function selectRadarMetrics(
  comparisons: MetricComparison[],
  profileKeys: string[],
): MetricComparison[] {
  const keys = profileKeys.length > 0 ? profileKeys : DEFAULT_RADAR_KEYS;
  const byKey = new Map(comparisons.map((comparison) => [comparison.key, comparison]));
  return keys.map((key) => byKey.get(key)).filter((item): item is MetricComparison => Boolean(item));
}

export interface ProfileFit {
  key: string;
  label: string;
  percentile: number;
  weightPct: number;
  matched: boolean;
}

/** Connect the target profile (View 1) to the player's actual data (View 3). */
export function evaluateProfileFit(
  profile: RankingProfile,
  comparisons: MetricComparison[],
): ProfileFit[] {
  const byKey = new Map(comparisons.map((comparison) => [comparison.key, comparison]));
  const weights = effectiveWeightPercent(profile.metrics);

  return profile.metrics
    .map((metric) => {
      const comparison = byKey.get(metric.key);
      if (!comparison) return null;
      return {
        key: metric.key,
        label: comparison.label,
        percentile: comparison.percentile,
        weightPct: weights.get(metric.key) ?? 0,
        matched: comparison.percentile >= MATCH_THRESHOLD,
      };
    })
    .filter((item): item is ProfileFit => item !== null)
    .sort((a, b) => b.weightPct - a.weightPct);
}
