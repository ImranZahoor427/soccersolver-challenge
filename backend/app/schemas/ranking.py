"""Request/response schemas for the scouting ranking endpoint."""
from __future__ import annotations

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, model_validator

from app.schemas.player import PlayerSummary


class NormalizationStrategy(str, Enum):
    MIN_MAX = "min_max"
    Z_SCORE = "z_score"


class MetricWeight(BaseModel):
    key: str
    weight: float = Field(ge=0, le=1)


class RankingProfile(BaseModel):
    """The target profile a club defines to score and rank candidates."""

    position: str
    age_min: Optional[int] = Field(default=None, ge=14, le=60)
    age_max: Optional[int] = Field(default=None, ge=14, le=60)
    leagues: list[str] = Field(default_factory=list)
    min_minutes: Optional[int] = Field(default=None, ge=0)
    metrics: list[MetricWeight] = Field(min_length=1)
    normalization: NormalizationStrategy = NormalizationStrategy.MIN_MAX
    limit: int = Field(default=50, ge=1, le=200)

    @model_validator(mode="after")
    def _validate(self) -> "RankingProfile":
        if self.age_min is not None and self.age_max is not None and self.age_min > self.age_max:
            raise ValueError("age_min cannot be greater than age_max")
        if not any(metric.weight > 0 for metric in self.metrics):
            raise ValueError("at least one metric must have a weight greater than zero")
        if len({metric.key for metric in self.metrics}) != len(self.metrics):
            raise ValueError("duplicate metric keys are not allowed")
        return self


class ScoreContribution(BaseModel):
    key: str
    label: str
    category: str
    weight: float
    raw_value: Optional[float]
    normalized_value: float
    percentile: float
    contribution: float
    contribution_pct: float
    imputed: bool


class RankedPlayer(BaseModel):
    rank: int
    player: PlayerSummary
    overall_score: float
    score_breakdown: list[ScoreContribution]


class RankingResponse(BaseModel):
    total_candidates: int
    returned: int
    results: list[RankedPlayer]
