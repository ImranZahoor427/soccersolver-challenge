"""Player-facing response schemas."""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel

from app.models.player import Player


class PlayerSummary(BaseModel):
    id: str
    name: str
    position: str
    club: str
    league: str
    nationality: str
    age: int
    matches: int
    minutes: int
    market_value: Optional[float] = None

    @classmethod
    def from_domain(cls, player: Player) -> "PlayerSummary":
        return cls(
            id=player.id,
            name=player.name,
            position=player.position,
            club=player.club,
            league=player.league,
            nationality=player.nationality,
            age=player.age,
            matches=player.matches,
            minutes=player.minutes,
        )


class MetricComparison(BaseModel):
    key: str
    label: str
    category: str
    value: Optional[float]
    peer_average: Optional[float]
    percentile: float
    higher_is_better: bool


class PlayerDetail(PlayerSummary):
    peer_group_label: str
    peer_group_size: int
    comparisons: list[MetricComparison]
