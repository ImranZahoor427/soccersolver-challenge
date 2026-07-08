"""FastAPI dependency-injection wiring.

The repository is instantiated once (the dataset is immutable at runtime) and
shared; services are thin, stateless wrappers created per request. This keeps the
routes free of construction logic and makes services trivial to swap in tests.
"""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from fastapi import Depends

from app.core.config import Settings, get_settings
from app.repositories.base import PlayerRepository
from app.repositories.csv_player_repository import CsvPlayerRepository
from app.services.meta_service import MetaService
from app.services.player_service import PlayerService
from app.services.ranking_service import RankingService


@lru_cache
def _build_repository(dataset_file: str) -> PlayerRepository:
    return CsvPlayerRepository(dataset_path=Path(dataset_file))


def get_repository(settings: Settings = Depends(get_settings)) -> PlayerRepository:
    return _build_repository(str(settings.dataset_file))


def get_ranking_service(
    repository: PlayerRepository = Depends(get_repository),
) -> RankingService:
    return RankingService(repository)


def get_player_service(
    repository: PlayerRepository = Depends(get_repository),
) -> PlayerService:
    return PlayerService(repository)


def get_meta_service(repository: PlayerRepository = Depends(get_repository)) -> MetaService:
    return MetaService(repository)
