import { apiClient } from "@/api/client";
import type {
  FilterOptions,
  Page,
  PlayerDetail,
  PlayerSummary,
  RankingProfile,
  RankingResponse,
} from "@/types/api";

export async function fetchFilters(): Promise<FilterOptions> {
  const { data } = await apiClient.get<FilterOptions>("/meta/filters");
  return data;
}

export async function fetchRanking(profile: RankingProfile): Promise<RankingResponse> {
  const { data } = await apiClient.post<RankingResponse>("/rankings", profile);
  return data;
}

export async function fetchPlayer(playerId: string): Promise<PlayerDetail> {
  const { data } = await apiClient.get<PlayerDetail>(`/players/${playerId}`);
  return data;
}

export interface PlayerQuery {
  page: number;
  size: number;
  position?: string;
  league?: string;
  search?: string;
}

export async function fetchPlayers(query: PlayerQuery): Promise<Page<PlayerSummary>> {
  const { data } = await apiClient.get<Page<PlayerSummary>>("/players", {
    params: {
      page: query.page,
      size: query.size,
      position: query.position || undefined,
      league: query.league || undefined,
      search: query.search || undefined,
    },
  });
  return data;
}
