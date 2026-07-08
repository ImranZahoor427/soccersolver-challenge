import { useState } from "react";
import { Search } from "lucide-react";
import type { FilterOptions, RankingProfile } from "@/types/api";
import { MetricSelector } from "@/features/profile/MetricSelector";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { MultiSelectChips } from "@/components/ui/MultiSelectChips";
import { SegmentedToggle } from "@/components/ui/SegmentedToggle";
import { Select } from "@/components/ui/Select";

const MAX_MINUTES = 3420;
const MIN_METRICS = 2;

interface ProfileFormProps {
  filters: FilterOptions;
  initial: RankingProfile;
  onSubmit: (profile: RankingProfile) => void;
}

export function ProfileForm({ filters, initial, onSubmit }: ProfileFormProps) {
  const [draft, setDraft] = useState<RankingProfile>(initial);
  const patch = (partial: Partial<RankingProfile>) => setDraft((current) => ({ ...current, ...partial }));

  const enoughMetrics = draft.metrics.length >= MIN_METRICS;
  const canSubmit = Boolean(draft.position) && enoughMetrics;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) onSubmit(draft);
      }}
      className="grid gap-5 lg:grid-cols-[1fr_1.1fr]"
    >
      <Card className="space-y-5">
        <SectionTitle>Target profile</SectionTitle>

        <Field label="Position" required>
          <Select
            options={filters.positions}
            value={draft.position}
            onChange={(event) => patch({ position: event.target.value })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Min age">
            <input
              type="number"
              className="input-base"
              min={filters.age_min}
              max={draft.age_max ?? filters.age_max}
              value={draft.age_min ?? ""}
              onChange={(event) =>
                patch({ age_min: event.target.value === "" ? undefined : Number(event.target.value) })
              }
            />
          </Field>
          <Field label="Max age">
            <input
              type="number"
              className="input-base"
              min={draft.age_min ?? filters.age_min}
              max={filters.age_max}
              value={draft.age_max ?? ""}
              onChange={(event) =>
                patch({ age_max: event.target.value === "" ? undefined : Number(event.target.value) })
              }
            />
          </Field>
        </div>

        <Field label="Leagues" hint="none = all leagues">
          <MultiSelectChips
            options={filters.leagues}
            selected={draft.leagues}
            onChange={(leagues) => patch({ leagues })}
          />
        </Field>

        <Field label="Minimum minutes played" hint={`${draft.min_minutes ?? 0} min`}>
          <input
            type="range"
            min={0}
            max={MAX_MINUTES}
            step={90}
            value={draft.min_minutes ?? 0}
            onChange={(event) => patch({ min_minutes: Number(event.target.value) })}
          />
        </Field>

        <Field label="Normalization" hint="how metrics are scaled">
          <SegmentedToggle
            value={draft.normalization}
            onChange={(normalization) => patch({ normalization })}
            options={[
              { value: "min_max", label: "Min-Max" },
              { value: "z_score", label: "Z-score" },
            ]}
          />
        </Field>
      </Card>

      <Card className="flex flex-col">
        <SectionTitle>Weighted metrics</SectionTitle>
        <p className="-mt-2 mb-3 text-xs text-slate-500">
          Pick the metrics that define this profile and set how much each matters. Weights are relative.
        </p>
        <div className="flex-1">
          <MetricSelector
            metrics={filters.metrics}
            value={draft.metrics}
            onChange={(metrics) => patch({ metrics })}
          />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
          <span className={`text-xs ${enoughMetrics ? "text-slate-500" : "text-amber-400"}`}>
            {draft.metrics.length} selected · pick at least {MIN_METRICS}
          </span>
          <Button type="submit" disabled={!canSubmit} icon={<Search className="h-4 w-4" />}>
            Find candidates
          </Button>
        </div>
      </Card>
    </form>
  );
}
