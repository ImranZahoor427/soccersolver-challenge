/**
 * TypeScript mirror of the backend API contract. Field names intentionally match
 * the JSON payloads (snake_case) so no mapping layer is required.
 */

export type NormalizationStrategy = "min_max" | "z_score";

export interface MetricInfo {
  key: string;
  label: string;
  category: string;
  description: string;
  higher_is_better: boolean;
}

export interface FilterOptions {
  positions: string[];
  leagues: string[];
  metrics: MetricInfo[];
  age_min: number;
  age_max: number;
}

export interface MetricWeight {
  key: string;
  weight: number;
}

export interface RankingProfile {
  position: string;
  age_min?: number | null;
  age_max?: number | null;
  leagues: string[];
  min_minutes?: number | null;
  metrics: MetricWeight[];
  normalization: NormalizationStrategy;
  limit: number;
}

export interface PlayerSummary {
  id: string;
  name: string;
  position: string;
  club: string;
  league: string;
  nationality: string;
  age: number;
  matches: number;
  minutes: number;
  market_value: number | null;
}

export interface ScoreContribution {
  key: string;
  label: string;
  category: string;
  weight: number;
  raw_value: number | null;
  normalized_value: number;
  percentile: number;
  contribution: number;
  contribution_pct: number;
  imputed: boolean;
}

export interface RankedPlayer {
  rank: number;
  player: PlayerSummary;
  overall_score: number;
  score_breakdown: ScoreContribution[];
}

export interface RankingResponse {
  total_candidates: number;
  returned: number;
  results: RankedPlayer[];
}

export interface MetricComparison {
  key: string;
  label: string;
  category: string;
  value: number | null;
  peer_average: number | null;
  percentile: number;
  higher_is_better: boolean;
}

export interface PlayerDetail extends PlayerSummary {
  peer_group_label: string;
  peer_group_size: number;
  comparisons: MetricComparison[];
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}
