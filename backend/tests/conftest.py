"""Shared test fixtures: an in-memory repository and a player factory."""
from __future__ import annotations

from typing import Optional, Sequence

import pytest

from app.models.player import Player
from app.repositories.base import PlayerRepository

_OPTIONAL_FIELDS = (
    "goals", "assists", "xg", "xa", "shots", "shots_on_target",
    "passes_completed", "passes_attempted", "pass_completion_pct",
    "progressive_pass_distance", "key_passes", "progressive_passes",
    "tackles", "interceptions", "blocks", "touches", "carries", "aerials_won",
)


class InMemoryPlayerRepository(PlayerRepository):
    def __init__(self, players: Sequence[Player]) -> None:
        self._players = list(players)
        self._by_id = {player.id: player for player in players}

    def list_all(self) -> Sequence[Player]:
        return self._players

    def get_by_id(self, player_id: str) -> Optional[Player]:
        return self._by_id.get(player_id)


def make_player(
    player_id: str,
    name: str,
    *,
    position: str = "Forward",
    club: str = "Test FC",
    league: str = "Premier League",
    nationality: str = "ENG",
    age: int = 25,
    matches: int = 10,
    minutes: int = 900,
    **stats: Optional[float],
) -> Player:
    """Build a Player with sensible defaults; override any metric via keyword."""
    optional = {field: stats.get(field, 0.0) for field in _OPTIONAL_FIELDS}
    return Player(
        id=player_id,
        name=name,
        position=position,
        club=club,
        league=league,
        nationality=nationality,
        age=age,
        matches=matches,
        minutes=minutes,
        **optional,
    )


@pytest.fixture
def sample_repository() -> InMemoryPlayerRepository:
    """Three forwards with clearly separated profiles for deterministic assertions."""
    players = [
        make_player("striker", "Prolific Striker", goals=20, assists=3, minutes=1800),
        make_player("creator", "Playmaker", goals=4, assists=15, minutes=1800),
        make_player("journeyman", "Journeyman", goals=2, assists=2, minutes=1800),
        make_player("veteran", "Old Guard", goals=18, assists=2, minutes=1800, age=36),
        make_player("winger", "La Liga Winger", goals=12, assists=10, minutes=1800, league="La Liga"),
    ]
    return InMemoryPlayerRepository(players)
