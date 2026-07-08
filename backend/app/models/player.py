"""Framework-agnostic domain model for a player.

Kept as a plain dataclass (not a Pydantic schema) so the domain stays independent
of the transport layer. Counting stats are stored raw; rate/per-90 conversions
live in the metric registry, giving a single source of truth for metric maths.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class Player:
    id: str
    name: str
    position: str
    club: str
    league: str
    nationality: str
    age: int
    matches: int
    minutes: int
    goals: Optional[float]
    assists: Optional[float]
    xg: Optional[float]
    xa: Optional[float]
    shots: Optional[float]
    shots_on_target: Optional[float]
    passes_completed: Optional[float]
    passes_attempted: Optional[float]
    pass_completion_pct: Optional[float]
    progressive_pass_distance: Optional[float]
    key_passes: Optional[float]
    progressive_passes: Optional[float]
    tackles: Optional[float]
    interceptions: Optional[float]
    blocks: Optional[float]
    touches: Optional[float]
    carries: Optional[float]
    aerials_won: Optional[float]
