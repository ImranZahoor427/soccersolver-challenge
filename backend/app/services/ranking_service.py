"""Scoring and ranking engine.

Pipeline for a scouting profile:

1. Filter the pool by position (required), age, league and minutes.
2. For every requested metric build a normalised column across the pool,
   imputing missing values with the column median.
3. Normalise the user's weights so they sum to 1 (relative importance only).
4. Score each player as ``100 * Σ (weight_m · normalised_m)`` and expose a full
   breakdown so the UI can explain *why* a player scores as they do.

The engine is deliberately transport-agnostic: it consumes a validated profile
schema and returns response schemas, but contains no FastAPI or HTTP concerns.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from app.models.metrics import MetricDefinition, get_metric
from app.models.player import Player
from app.repositories.base import PlayerRepository
from app.schemas.player import PlayerSummary
from app.schemas.ranking import (
    NormalizationStrategy,
    RankedPlayer,
    RankingProfile,
    RankingResponse,
    ScoreContribution,
)
from app.services import normalization


@dataclass
class _MetricColumn:
    """A single metric evaluated across the whole candidate pool."""

    definition: MetricDefinition
    weight: float
    raw_values: list[Optional[float]]
    imputed: list[bool]
    normalized: list[float]
    percentiles: list[float]


class RankingService:
    def __init__(self, repository: PlayerRepository) -> None:
        self._repository = repository

    def rank(self, profile: RankingProfile) -> RankingResponse:
        pool = self._repository.query(
            position=profile.position,
            leagues=profile.leagues or None,
            age_min=profile.age_min,
            age_max=profile.age_max,
            min_minutes=profile.min_minutes,
        )
        if not pool:
            return RankingResponse(total_candidates=0, returned=0, results=[])

        weights = self._normalise_weights(profile)
        columns = [
            self._build_column(pool, get_metric(key), weight, profile.normalization)
            for key, weight in weights.items()
        ]

        ranked = self._score_pool(pool, columns)
        ranked.sort(key=lambda entry: (-entry.overall_score, entry.player.name))
        results = self._finalise(ranked, profile.limit)
        return RankingResponse(total_candidates=len(pool), returned=len(results), results=results)

    @staticmethod
    def _normalise_weights(profile: RankingProfile) -> dict[str, float]:
        """Keep positively weighted, known metrics and rescale them to sum to 1."""
        weighted = {
            metric.key: metric.weight
            for metric in profile.metrics
            if metric.weight > 0 and get_metric(metric.key) is not None
        }
        total = sum(weighted.values())
        return {key: value / total for key, value in weighted.items()}

    @staticmethod
    def _build_column(
        pool: list[Player],
        definition: MetricDefinition,
        weight: float,
        strategy: NormalizationStrategy,
    ) -> _MetricColumn:
        raw_values = [definition.extractor(player) for player in pool]
        fallback = normalization.median_or(raw_values)
        filled = [value if value is not None else fallback for value in raw_values]

        scaler = (
            normalization.z_score_scale
            if strategy is NormalizationStrategy.Z_SCORE
            else normalization.min_max_scale
        )
        normalized = scaler(filled)
        percentiles = normalization.percentile_ranks(filled)

        if not definition.higher_is_better:
            normalized = [1.0 - value for value in normalized]
            percentiles = [round(100.0 - value, 1) for value in percentiles]

        return _MetricColumn(
            definition=definition,
            weight=weight,
            raw_values=raw_values,
            imputed=[value is None for value in raw_values],
            normalized=normalized,
            percentiles=percentiles,
        )

    def _score_pool(self, pool: list[Player], columns: list[_MetricColumn]) -> list[RankedPlayer]:
        return [self._score_player(index, player, columns) for index, player in enumerate(pool)]

    @staticmethod
    def _score_player(index: int, player: Player, columns: list[_MetricColumn]) -> RankedPlayer:
        overall = sum(column.weight * column.normalized[index] for column in columns)
        breakdown = [
            ScoreContribution(
                key=column.definition.key,
                label=column.definition.label,
                category=column.definition.category,
                weight=round(column.weight, 4),
                raw_value=column.raw_values[index],
                normalized_value=round(column.normalized[index], 4),
                percentile=column.percentiles[index],
                contribution=round(column.weight * column.normalized[index], 4),
                contribution_pct=round(
                    (column.weight * column.normalized[index] / overall * 100) if overall else 0.0,
                    1,
                ),
                imputed=column.imputed[index],
            )
            for column in columns
        ]
        breakdown.sort(key=lambda item: item.contribution, reverse=True)
        return RankedPlayer(
            rank=0,
            player=PlayerSummary.from_domain(player),
            overall_score=round(overall * 100, 1),
            score_breakdown=breakdown,
        )

    @staticmethod
    def _finalise(ranked: list[RankedPlayer], limit: int) -> list[RankedPlayer]:
        top = ranked[:limit]
        for position, entry in enumerate(top, start=1):
            entry.rank = position
        return top
