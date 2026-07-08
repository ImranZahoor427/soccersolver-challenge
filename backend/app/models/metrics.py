"""Registry of scoring metrics.

Each metric knows how to extract a comparable value from a raw :class:`Player`.
Counting stats are converted to per-90 so players with different minutes are
compared on equal footing; rate stats (e.g. pass completion %) are used as-is.
Both the ranking engine and the player-comparison endpoint read from this single
registry, so a metric is defined exactly once.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Callable, Optional

from app.models.player import Player


@dataclass(frozen=True)
class MetricDefinition:
    key: str
    label: str
    category: str
    description: str
    extractor: Callable[[Player], Optional[float]]
    higher_is_better: bool = True


def _per90(value: Optional[float], minutes: int) -> Optional[float]:
    """Normalise a counting stat to a per-90-minutes rate."""
    if value is None or minutes <= 0:
        return None
    return round(value * 90.0 / minutes, 3)


def _per90_of(attribute: str) -> Callable[[Player], Optional[float]]:
    return lambda player: _per90(getattr(player, attribute), player.minutes)


def _raw(attribute: str) -> Callable[[Player], Optional[float]]:
    return lambda player: getattr(player, attribute)


METRICS: tuple[MetricDefinition, ...] = (
    MetricDefinition("goals_per90", "Goals per 90", "Attacking",
                     "Non-penalty and penalty goals scored per 90 minutes.", _per90_of("goals")),
    MetricDefinition("xg_per90", "Expected goals per 90", "Attacking",
                     "Quality of shooting chances taken, per 90 minutes.", _per90_of("xg")),
    MetricDefinition("shots_per90", "Shots per 90", "Attacking",
                     "Shot volume per 90 minutes.", _per90_of("shots")),
    MetricDefinition("shots_on_target_per90", "Shots on target per 90", "Attacking",
                     "Shots on target per 90 minutes.", _per90_of("shots_on_target")),
    MetricDefinition("assists_per90", "Assists per 90", "Creativity",
                     "Assists provided per 90 minutes.", _per90_of("assists")),
    MetricDefinition("xa_per90", "Expected assists per 90", "Creativity",
                     "Quality of chances created for teammates, per 90 minutes.", _per90_of("xa")),
    MetricDefinition("key_passes_per90", "Key passes per 90", "Creativity",
                     "Passes leading directly to a shot, per 90 minutes.", _per90_of("key_passes")),
    MetricDefinition("passes_completed_per90", "Passes completed per 90", "Passing",
                     "Completed passes per 90 minutes.", _per90_of("passes_completed")),
    MetricDefinition("pass_completion_pct", "Pass completion %", "Passing",
                     "Share of attempted passes completed.", _raw("pass_completion_pct")),
    MetricDefinition("progressive_passes_per90", "Progressive passes per 90", "Passing",
                     "Passes that move the ball meaningfully upfield, per 90 minutes.",
                     _per90_of("progressive_passes")),
    MetricDefinition("tackles_per90", "Tackles per 90", "Defending",
                     "Tackles attempted per 90 minutes.", _per90_of("tackles")),
    MetricDefinition("interceptions_per90", "Interceptions per 90", "Defending",
                     "Interceptions per 90 minutes.", _per90_of("interceptions")),
    MetricDefinition("blocks_per90", "Blocks per 90", "Defending",
                     "Balls blocked per 90 minutes.", _per90_of("blocks")),
    MetricDefinition("aerials_won_per90", "Aerials won per 90", "Duels",
                     "Aerial duels won per 90 minutes.", _per90_of("aerials_won")),
    MetricDefinition("carries_per90", "Carries per 90", "Possession",
                     "Ball carries per 90 minutes.", _per90_of("carries")),
    MetricDefinition("touches_per90", "Touches per 90", "Possession",
                     "Touches of the ball per 90 minutes.", _per90_of("touches")),
)

METRIC_BY_KEY: dict[str, MetricDefinition] = {metric.key: metric for metric in METRICS}


def get_metric(key: str) -> Optional[MetricDefinition]:
    return METRIC_BY_KEY.get(key)
