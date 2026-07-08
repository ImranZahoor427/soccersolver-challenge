import { Link } from "react-router-dom";
import type { PlayerSummary } from "@/types/api";
import { Badge } from "@/components/ui/Badge";

export function PlayerCard({ player }: { player: PlayerSummary }) {
  return (
    <Link
      to={`/players/${player.id}`}
      className="card flex flex-col gap-3 p-4 transition hover:border-pitch-500/50 hover:bg-ink-900"
    >
      <div>
        <h3 className="truncate font-semibold text-slate-100">{player.name}</h3>
        <p className="text-sm text-slate-400">
          {player.club} · {player.nationality}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge>{player.position}</Badge>
        <Badge>{player.league}</Badge>
        <Badge>Age {player.age}</Badge>
      </div>
      <p className="text-xs text-slate-500">
        {player.matches} matches · {player.minutes.toLocaleString()} min
      </p>
    </Link>
  );
}
