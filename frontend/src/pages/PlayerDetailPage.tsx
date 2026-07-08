import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import type { MetricComparison } from "@/types/api";
import { useProfile } from "@/features/profile/ProfileContext";
import { evaluateProfileFit, selectRadarMetrics } from "@/features/detail/analysis";
import { ProfileFitPanel } from "@/features/detail/ProfileFitPanel";
import { usePlayerDetail } from "@/hooks/usePlayerDetail";
import { PercentileMeter } from "@/components/PercentileMeter";
import { RadarComparison } from "@/components/RadarComparison";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/QueryState";
import { categoryColor } from "@/utils/metrics";

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="text-lg font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function groupByCategory(comparisons: MetricComparison[]): [string, MetricComparison[]][] {
  const groups = new Map<string, MetricComparison[]>();
  for (const comparison of comparisons) {
    const bucket = groups.get(comparison.category) ?? [];
    bucket.push(comparison);
    groups.set(comparison.category, bucket);
  }
  return [...groups.entries()];
}

export function PlayerDetailPage() {
  const { playerId } = useParams();
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { data: player, isLoading, isError } = usePlayerDetail(playerId);

  if (isLoading) return <LoadingState label="Loading player…" />;
  if (isError || !player) return <ErrorState message="Player not found." />;

  const profileKeys = profile?.metrics.map((metric) => metric.key) ?? [];
  const radarMetrics = selectRadarMetrics(player.comparisons, profileKeys);
  const fits = profile ? evaluateProfileFit(profile, player.comparisons) : [];

  return (
    <div className="space-y-5">
      <Button variant="ghost" icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)}>
        Back
      </Button>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">{player.name}</h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge className="border-pitch-500/40 bg-pitch-500/10 text-pitch-300">{player.position}</Badge>
              <Badge>{player.club}</Badge>
              <Badge>{player.league}</Badge>
              <Badge>{player.nationality}</Badge>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
            <StatItem label="Age" value={String(player.age)} />
            <StatItem label="Matches" value={String(player.matches)} />
            <StatItem label="Minutes" value={player.minutes.toLocaleString()} />
            <StatItem
              label="Market value"
              value={player.market_value ? `€${player.market_value}M` : "N/A"}
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle>Performance radar</SectionTitle>
          <p className="-mt-2 mb-2 text-xs text-slate-500">
            Percentile vs {player.peer_group_label} ({player.peer_group_size} players). The grey ring is
            the peer median.
          </p>
          <RadarComparison comparisons={radarMetrics} />
        </Card>

        <Card>
          <SectionTitle>Profile fit</SectionTitle>
          {profile ? (
            <ProfileFitPanel fits={fits} />
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-400">
                Define a target profile to see which of this player's metrics match your requirements.
              </p>
              <Button variant="secondary" onClick={() => navigate("/")}>
                Build a profile
              </Button>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <SectionTitle>How they compare to {player.peer_group_label}</SectionTitle>
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          {groupByCategory(player.comparisons).map(([category, comparisons]) => (
            <div key={category} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor(category) }} />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {category}
                </span>
              </div>
              {comparisons.map((comparison) => (
                <PercentileMeter key={comparison.key} comparison={comparison} />
              ))}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
