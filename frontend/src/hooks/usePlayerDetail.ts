import { useQuery } from "@tanstack/react-query";
import { fetchPlayer } from "@/api/endpoints";

export function usePlayerDetail(playerId: string | undefined) {
  return useQuery({
    queryKey: ["player", playerId],
    queryFn: () => fetchPlayer(playerId as string),
    enabled: Boolean(playerId),
  });
}
