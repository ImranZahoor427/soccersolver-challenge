import type { MetricWeight } from "@/types/api";

/**
 * Convert raw slider weights into the effective percentages the backend will use
 * (weights are normalised to sum to 100%). Keeps UI and server maths in sync.
 */
export function effectiveWeightPercent(metrics: MetricWeight[]): Map<string, number> {
  const total = metrics.reduce((sum, metric) => sum + metric.weight, 0);
  const result = new Map<string, number>();
  for (const metric of metrics) {
    result.set(metric.key, total > 0 ? Math.round((metric.weight / total) * 100) : 0);
  }
  return result;
}
