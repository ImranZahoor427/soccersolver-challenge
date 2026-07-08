"""Repository abstraction for player data access.

The interface hides the storage mechanism from the service layer. Filtering and
aggregation are expressed in terms of the domain model, so swapping the CSV
backend for a database only requires reimplementing ``list_all`` and
``get_by_id``.
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Optional, Sequence

from app.models.player import Player


class PlayerRepository(ABC):
    @abstractmethod
    def list_all(self) -> Sequence[Player]:
        """Return every player in the dataset."""

    @abstractmethod
    def get_by_id(self, player_id: str) -> Optional[Player]:
        """Return a single player by id, or ``None`` when absent."""

    def query(
        self,
        *,
        position: Optional[str] = None,
        leagues: Optional[Sequence[str]] = None,
        age_min: Optional[int] = None,
        age_max: Optional[int] = None,
        min_minutes: Optional[int] = None,
        search: Optional[str] = None,
    ) -> list[Player]:
        """Filter players by the supplied criteria (all filters are optional)."""
        league_set = {league.lower() for league in leagues} if leagues else None
        needle = search.lower().strip() if search else None

        def matches(player: Player) -> bool:
            if position and player.position != position:
                return False
            if league_set is not None and player.league.lower() not in league_set:
                return False
            if age_min is not None and player.age < age_min:
                return False
            if age_max is not None and player.age > age_max:
                return False
            if min_minutes is not None and player.minutes < min_minutes:
                return False
            if needle and needle not in player.name.lower() and needle not in player.club.lower():
                return False
            return True

        return [player for player in self.list_all() if matches(player)]

    def peers(self, player: Player) -> list[Player]:
        """Players sharing the reference player's position and league."""
        return [
            candidate
            for candidate in self.list_all()
            if candidate.position == player.position and candidate.league == player.league
        ]

    def distinct_positions(self) -> list[str]:
        return sorted({player.position for player in self.list_all()})

    def distinct_leagues(self) -> list[str]:
        return sorted({player.league for player in self.list_all()})

    def age_bounds(self) -> tuple[int, int]:
        ages = [player.age for player in self.list_all()]
        return (min(ages), max(ages)) if ages else (0, 0)
