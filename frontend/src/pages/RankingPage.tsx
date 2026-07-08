import { SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/features/profile/ProfileContext";
import { useFilters } from "@/hooks/useFilters";
import { useRanking } from "@/hooks/useRanking";
import { PlayerRankCard } from "@/components/PlayerRankCard";
import { ProfileSummary } from "@/components/ProfileSummary";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/QueryState";

export function RankingPage() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { data: filters } = useFilters();
  const { data, isLoading, isError, isFetching } = useRanking(profile);

  if (!profile) {
    return (
      <div className="card p-10 text-center">
        <EmptyState message="No profile defined yet." />
        <Button icon={<SlidersHorizontal className="h-4 w-4" />} onClick={() => navigate("/")}>
          Build a profile
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {filters && <ProfileSummary profile={profile} metrics={filters.metrics} onEdit={() => navigate("/")} />}

      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-white">Candidate ranking</h1>
        {data && (
          <p className="text-sm text-slate-400">
            Showing {data.returned} of {data.total_candidates} candidates
          </p>
        )}
      </div>

      {isLoading && <LoadingState label="Scoring candidates…" />}
      {isError && <ErrorState message="Ranking request failed." />}
      {data && data.results.length === 0 && (
        <EmptyState message="No players match these filters. Try widening the age range or leagues." />
      )}

      {data && data.results.length > 0 && (
        <div className={`space-y-3 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          {data.results.map((entry) => (
            <PlayerRankCard key={entry.player.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
