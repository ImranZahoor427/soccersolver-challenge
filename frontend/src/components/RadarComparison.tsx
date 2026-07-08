import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type { MetricComparison } from "@/types/api";

function shortLabel(label: string): string {
  return label
    .replace("Expected goals", "xG")
    .replace("Expected assists", "xA")
    .replace(" per 90", "");
}

/** Percentile radar: the player against the positional-peer median (the 50 ring). */
export function RadarComparison({ comparisons }: { comparisons: MetricComparison[] }) {
  const data = comparisons.map((comparison) => ({
    metric: shortLabel(comparison.label),
    percentile: comparison.percentile,
    peer: 50,
  }));

  return (
    <ResponsiveContainer width="100%" height={340}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="rgba(255,255,255,0.12)" />
        <PolarAngleAxis dataKey="metric" tick={{ fill: "#94a3b8", fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar name="Peer median" dataKey="peer" stroke="#475569" fill="#475569" fillOpacity={0.15} />
        <Radar name="Player" dataKey="percentile" stroke="#22c55e" fill="#22c55e" fillOpacity={0.45} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
