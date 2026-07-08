import type { MetricComparison } from "@/types/api";
import { TIER_BG, formatNumber, percentileTier } from "@/utils/format";

/** One metric row for the detail view: player value vs peer average + percentile bar. */
export function PercentileMeter({ comparison }: { comparison: MetricComparison }) {
  const tier = percentileTier(comparison.percentile);

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="text-slate-300">{comparison.label}</span>
        <span className="tabular-nums text-slate-400">
          <span className="font-semibold text-slate-100">{formatNumber(comparison.value)}</span>
          <span className="mx-1 text-slate-600">vs</span>
          <span title="Peer average">{formatNumber(comparison.peer_average)}</span>
        </span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-white/5">
        <div
          className={`h-full rounded-full ${TIER_BG[tier]} transition-all duration-500`}
          style={{ width: `${comparison.percentile}%` }}
        />
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/25" title="Peer median" />
      </div>
    </div>
  );
}
