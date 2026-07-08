import { Pencil } from "lucide-react";
import type { MetricInfo, RankingProfile } from "@/types/api";
import { effectiveWeightPercent } from "@/features/profile/weights";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { categoryColor } from "@/utils/metrics";

interface ProfileSummaryProps {
  profile: RankingProfile;
  metrics: MetricInfo[];
  onEdit: () => void;
}

export function ProfileSummary({ profile, metrics, onEdit }: ProfileSummaryProps) {
  const labels = new Map(metrics.map((metric) => [metric.key, metric]));
  const weights = effectiveWeightPercent(profile.metrics);

  return (
    <div className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className="border-pitch-500/40 bg-pitch-500/10 text-pitch-300">{profile.position}</Badge>
          <Badge>
            Age {profile.age_min ?? "any"}–{profile.age_max ?? "any"}
          </Badge>
          <Badge>
            {profile.leagues.length > 0 ? profile.leagues.join(", ") : "All leagues"}
          </Badge>
          <Badge>Min {profile.min_minutes ?? 0} mins</Badge>
          <Badge>{profile.normalization === "z_score" ? "Z-score" : "Min-max"}</Badge>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {profile.metrics.map((metric) => {
            const info = labels.get(metric.key);
            const color = info ? categoryColor(info.category) : undefined;
            return (
              <Badge key={metric.key} color={color}>
                {info?.label ?? metric.key} · {weights.get(metric.key)}%
              </Badge>
            );
          })}
        </div>
      </div>
      <Button variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={onEdit}>
        Edit profile
      </Button>
    </div>
  );
}
