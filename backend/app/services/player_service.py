"""Read-side services for browsing players and building the detailed profile view."""
from __future__ import annotations

from math import ceil
from statistics import fmean
from typing import Optional

from app.core.exceptions import PlayerNotFoundError
from app.models.metrics import METRICS, MetricDefinition
from app.models.player import Player
from app.repositories.base import PlayerRepository
from app.schemas.common import Page
from app.schemas.player import MetricComparison, PlayerDetail, PlayerSummary


class PlayerService:
    def __init__(self, repository: PlayerRepository) -> None:
        self._repository = repository

    def list_players(
        self,
        *,
        page: int,
        size: int,
        position: Optional[str] = None,
        league: Optional[str] = None,
        search: Optional[str] = None,
    ) -> Page[PlayerSummary]:
        matches = self._repository.query(
            position=position,
            leagues=[league] if league else None,
            search=search,
        )
        matches.sort(key=lambda player: player.name)
        start = (page - 1) * size
        window = matches[start : start + size]
        return Page[PlayerSummary](
            items=[PlayerSummary.from_domain(player) for player in window],
            total=len(matches),
            page=page,
            size=size,
            pages=ceil(len(matches) / size) if size else 0,
        )

    def get_detail(self, player_id: str) -> PlayerDetail:
        player = self._repository.get_by_id(player_id)
        if player is None:
            raise PlayerNotFoundError()

        peers = self._repository.peers(player)
        comparisons = [self._compare(player, peers, metric) for metric in METRICS]
        return PlayerDetail(
            **PlayerSummary.from_domain(player).model_dump(),
            peer_group_label=f"{player.position}s in {player.league}",
            peer_group_size=len(peers),
            comparisons=comparisons,
        )

    @staticmethod
    def _compare(
        player: Player, peers: list[Player], metric: MetricDefinition
    ) -> MetricComparison:
        """Contextualise a player's metric against positional peers in the same league."""
        peer_values = [
            value for value in (metric.extractor(peer) for peer in peers) if value is not None
        ]
        player_value = metric.extractor(player)
        peer_average = round(fmean(peer_values), 3) if peer_values else None
        percentile = PlayerService._percentile_of(player_value, peer_values, metric.higher_is_better)
        return MetricComparison(
            key=metric.key,
            label=metric.label,
            category=metric.category,
            value=player_value,
            peer_average=peer_average,
            percentile=percentile,
            higher_is_better=metric.higher_is_better,
        )

    @staticmethod
    def _percentile_of(
        value: Optional[float], population: list[float], higher_is_better: bool
    ) -> float:
        if value is None or not population:
            return 0.0
        below = sum(1 for other in population if other < value)
        equal = sum(1 for other in population if other == value)
        percentile = (below + 0.5 * equal) / len(population) * 100
        if not higher_is_better:
            percentile = 100.0 - percentile
        return round(percentile, 1)
