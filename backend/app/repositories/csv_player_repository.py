"""CSV-backed implementation of :class:`PlayerRepository`.

The dataset is small (~1.8k rows) and read-only, so it is parsed once at startup
and held in memory. This keeps queries fast without a database dependency while
leaving the door open for a different backend behind the same interface.
"""
from __future__ import annotations

import csv
from pathlib import Path
from typing import Optional, Sequence

from app.core.logging import get_logger
from app.models.player import Player
from app.repositories.base import PlayerRepository

logger = get_logger(__name__)

_OPTIONAL_FLOAT_FIELDS = (
    "goals", "assists", "xg", "xa", "shots", "shots_on_target",
    "passes_completed", "passes_attempted", "pass_completion_pct",
    "progressive_pass_distance", "key_passes", "progressive_passes",
    "tackles", "interceptions", "blocks", "touches", "carries", "aerials_won",
)


def _to_optional_float(value: str) -> Optional[float]:
    value = value.strip()
    if value == "":
        return None
    try:
        return float(value)
    except ValueError:
        return None


class CsvPlayerRepository(PlayerRepository):
    def __init__(self, dataset_path: Path) -> None:
        self._players = self._load(dataset_path)
        self._by_id = {player.id: player for player in self._players}
        logger.info("Loaded %d players from %s", len(self._players), dataset_path.name)

    @staticmethod
    def _row_to_player(row: dict[str, str]) -> Player:
        optional = {field: _to_optional_float(row[field]) for field in _OPTIONAL_FLOAT_FIELDS}
        return Player(
            id=row["id"],
            name=row["name"],
            position=row["position"],
            club=row["club"],
            league=row["league"],
            nationality=row["nationality"],
            age=int(row["age"]),
            matches=int(row["matches"]),
            minutes=int(row["minutes"]),
            **optional,
        )

    def _load(self, dataset_path: Path) -> list[Player]:
        if not dataset_path.exists():
            raise FileNotFoundError(f"Dataset not found at {dataset_path}")
        with dataset_path.open(newline="", encoding="utf-8") as handle:
            return [self._row_to_player(row) for row in csv.DictReader(handle)]

    def list_all(self) -> Sequence[Player]:
        return self._players

    def get_by_id(self, player_id: str) -> Optional[Player]:
        return self._by_id.get(player_id)
