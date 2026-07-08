import { Info } from "lucide-react";
import type { ScoreContribution } from "@/types/api";
import { formatNumber } from "@/utils/format";
import { categoryColor } from "@/utils/metrics";

interface ScoreBreakdownProps {
  breakdown: ScoreContribution[];
  compact?: boolean;
}

/** Stacked contribution bar + per-metric rows explaining how a score was built. */
export function ScoreBreakdown({ breakdown, compact = false }: ScoreBreakdownProps) {
  const rows = compact ? breakdown.slice(0, 3) : breakdown;

  return (
    <div className="space-y-3">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/5">
        {breakdown.map((item) => (
          <div
            key={item.key}
            title={`${item.label}: ${item.contribution_pct}% of score`}
            style={{ width: `${item.contribution_pct}%`, backgroundColor: categoryColor(item.category) }}
          />
        ))}
      </div>

      <ul className="space-y-1.5">
        {rows.map((item) => (
          <li key={item.key} className="flex items-center gap-3 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: categoryColor(item.category) }}
            />
            <span className="flex-1 truncate text-slate-300">
              {item.label}
              {item.imputed && (
                <span
                  className="ml-1.5 inline-flex items-center gap-0.5 text-xs text-amber-400"
                  title="Missing value imputed with the pool median"
                >
                  <Info className="h-3 w-3" /> est.
                </span>
              )}
            </span>
            <span className="tabular-nums text-slate-400" title="Percentile within the candidate pool">
              {item.percentile.toFixed(0)}pct
            </span>
            <span className="w-14 text-right font-semibold tabular-nums text-slate-100">
              {item.contribution_pct.toFixed(0)}%
            </span>
          </li>
        ))}
      </ul>

      {compact && breakdown.length > rows.length && (
        <p className="text-xs text-slate-500">+{breakdown.length - rows.length} more factors</p>
      )}

      {!compact && (
        <p className="flex items-center gap-1 pt-1 text-xs text-slate-500">
          <Info className="h-3 w-3" />
          Raw values shown per 90 minutes where applicable.
          {" "}
          {breakdown.some((item) => item.raw_value !== null) && (
            <span className="text-slate-600">
              e.g. {breakdown[0].label} {formatNumber(breakdown[0].raw_value)}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
