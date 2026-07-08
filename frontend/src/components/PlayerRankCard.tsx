import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { RankedPlayer } from "@/types/api";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { ScoreRing } from "@/components/ScoreRing";
import { Badge } from "@/components/ui/Badge";

export function PlayerRankCard({ entry }: { entry: RankedPlayer }) {
  const { player } = entry;
  return (
    <Link
      to={`/players/${player.id}`}
      className="card group flex flex-col gap-4 p-4 transition hover:border-pitch-500/50 hover:bg-ink-900 sm:flex-row sm:items-center"
    >
      <div className="flex items-center gap-4 sm:w-16">
        <span className="w-6 text-center text-lg font-bold text-slate-500">{entry.rank}</span>
        <ScoreRing score={entry.overall_score} size={56} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-semibold text-slate-100 group-hover:text-white">
            {player.name}
          </h3>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-pitch-400" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge>{player.position}</Badge>
          <Badge>{player.club}</Badge>
          <Badge>{player.league}</Badge>
          <Badge>Age {player.age}</Badge>
        </div>
      </div>

      <div className="sm:w-64">
        <ScoreBreakdown breakdown={entry.score_breakdown} compact />
      </div>
    </Link>
  );
}
