import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchPlayers, type PlayerQuery } from "@/api/endpoints";

export function usePlayers(query: PlayerQuery) {
  return useQuery({
    queryKey: ["players", query],
    queryFn: () => fetchPlayers(query),
    placeholderData: keepPreviousData,
  });
}
