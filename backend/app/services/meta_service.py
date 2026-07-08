"""Exposes the option set that drives the profile-definition form."""
from __future__ import annotations

from app.models.metrics import METRICS
from app.repositories.base import PlayerRepository
from app.schemas.meta import FilterOptions, MetricInfo


class MetaService:
    def __init__(self, repository: PlayerRepository) -> None:
        self._repository = repository

    def filter_options(self) -> FilterOptions:
        age_min, age_max = self._repository.age_bounds()
        return FilterOptions(
            positions=self._repository.distinct_positions(),
            leagues=self._repository.distinct_leagues(),
            metrics=[
                MetricInfo(
                    key=metric.key,
                    label=metric.label,
                    category=metric.category,
                    description=metric.description,
                    higher_is_better=metric.higher_is_better,
                )
                for metric in METRICS
            ],
            age_min=age_min,
            age_max=age_max,
        )
