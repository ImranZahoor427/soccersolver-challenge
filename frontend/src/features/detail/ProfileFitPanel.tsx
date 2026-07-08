import { CheckCircle2, XCircle } from "lucide-react";
import type { ProfileFit } from "@/features/detail/analysis";
import { MATCH_THRESHOLD } from "@/features/detail/analysis";

export function ProfileFitPanel({ fits }: { fits: ProfileFit[] }) {
  const matchedCount = fits.filter((fit) => fit.matched).length;

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-400">
        Meets <span className="font-semibold text-slate-100">{matchedCount}</span> of {fits.length} target
        metrics (top {100 - MATCH_THRESHOLD}% of peers).
      </p>
      <ul className="space-y-2">
        {fits.map((fit) => (
          <li key={fit.key} className="flex items-center gap-3">
            {fit.matched ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="h-5 w-5 shrink-0 text-slate-600" />
            )}
            <span className="flex-1 text-sm text-slate-200">{fit.label}</span>
            <span className="text-xs text-slate-500">weight {fit.weightPct}%</span>
            <span
              className={`w-12 text-right text-sm font-semibold tabular-nums ${
                fit.matched ? "text-emerald-400" : "text-slate-400"
              }`}
            >
              {fit.percentile.toFixed(0)}pct
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
