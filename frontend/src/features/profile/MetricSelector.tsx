import { Check } from "lucide-react";
import type { MetricInfo, MetricWeight } from "@/types/api";
import { effectiveWeightPercent } from "@/features/profile/weights";
import { categoryColor } from "@/utils/metrics";

const DEFAULT_WEIGHT = 0.3;

interface MetricSelectorProps {
  metrics: MetricInfo[];
  value: MetricWeight[];
  onChange: (value: MetricWeight[]) => void;
}

function groupByCategory(metrics: MetricInfo[]): [string, MetricInfo[]][] {
  const groups = new Map<string, MetricInfo[]>();
  for (const metric of metrics) {
    const bucket = groups.get(metric.category) ?? [];
    bucket.push(metric);
    groups.set(metric.category, bucket);
  }
  return [...groups.entries()];
}

export function MetricSelector({ metrics, value, onChange }: MetricSelectorProps) {
  const selected = new Map(value.map((metric) => [metric.key, metric.weight]));
  const effective = effectiveWeightPercent(value);

  const toggle = (key: string) => {
    if (selected.has(key)) {
      onChange(value.filter((metric) => metric.key !== key));
    } else {
      onChange([...value, { key, weight: DEFAULT_WEIGHT }]);
    }
  };

  const setWeight = (key: string, weight: number) => {
    onChange(value.map((metric) => (metric.key === key ? { key, weight } : metric)));
  };

  return (
    <div className="space-y-4">
      {groupByCategory(metrics).map(([category, items]) => (
        <div key={category}>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor(category) }} />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{category}</span>
          </div>
          <div className="space-y-1.5">
            {items.map((metric) => {
              const isActive = selected.has(metric.key);
              return (
                <div
                  key={metric.key}
                  className={`rounded-lg border px-3 py-2 transition ${
                    isActive ? "border-pitch-500/40 bg-pitch-500/5" : "border-white/5 bg-white/[0.02]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggle(metric.key)}
                      title={metric.description}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                        isActive ? "border-pitch-500 bg-pitch-500 text-white" : "border-white/20"
                      }`}
                    >
                      {isActive && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <span className="flex-1 text-sm text-slate-200" title={metric.description}>
                      {metric.label}
                    </span>
                    {isActive && (
                      <span className="w-12 text-right text-sm font-semibold tabular-nums text-pitch-300">
                        {effective.get(metric.key)}%
                      </span>
                    )}
                  </div>
                  {isActive && (
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={selected.get(metric.key)}
                      onChange={(event) => setWeight(metric.key, Number(event.target.value))}
                      className="mt-2.5"
                      aria-label={`${metric.label} importance`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
