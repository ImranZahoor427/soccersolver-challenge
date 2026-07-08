import { useQuery } from "@tanstack/react-query";
import { fetchRanking } from "@/api/endpoints";
import type { RankingProfile } from "@/types/api";

export function useRanking(profile: RankingProfile | null) {
  return useQuery({
    queryKey: ["ranking", profile],
    queryFn: () => fetchRanking(profile as RankingProfile),
    enabled: profile !== null,
  });
}
