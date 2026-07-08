import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useProfile } from "@/features/profile/ProfileContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useFilters } from "@/hooks/useFilters";
import { usePlayers } from "@/hooks/usePlayers";
import { PlayerCard } from "@/components/PlayerCard";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/QueryState";

const PAGE_SIZE = 24;
const ALL = "All";

export function SearchPage() {
  const { data: filters } = useFilters();
  const { profile } = useProfile();

  const [search, setSearch] = useState("");
  const [position, setPosition] = useState(ALL);
  const [league, setLeague] = useState(profile?.leagues[0] ?? ALL);
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(
    () => ({
      page,
      size: PAGE_SIZE,
      position: position === ALL ? undefined : position,
      league: league === ALL ? undefined : league,
      search: debouncedSearch,
    }),
    [page, position, league, debouncedSearch],
  );

  const { data, isLoading, isError } = usePlayers(query);

  const resetTo = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-white">Player search</h1>

      <div className="card grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className="input-base pl-9"
            placeholder="Search player or club…"
            value={search}
            onChange={(event) => resetTo(setSearch)(event.target.value)}
          />
        </div>
        <Select
          options={filters ? [ALL, ...filters.positions] : [ALL]}
          value={position}
          onChange={(event) => resetTo(setPosition)(event.target.value)}
        />
        <Select
          options={filters ? [ALL, ...filters.leagues] : [ALL]}
          value={league}
          onChange={(event) => resetTo(setLeague)(event.target.value)}
        />
      </div>

      {isLoading && <LoadingState />}
      {isError && <ErrorState message="Could not load players." />}
      {data && data.items.length === 0 && <EmptyState message="No players match your search." />}

      {data && data.items.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
          <div className="flex items-center justify-between pt-2">
            <p className="text-sm text-slate-400">
              Page {data.page} of {data.pages} · {data.total} players
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                icon={<ChevronLeft className="h-4 w-4" />}
              >
                Prev
              </Button>
              <Button
                variant="secondary"
                disabled={page >= data.pages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
