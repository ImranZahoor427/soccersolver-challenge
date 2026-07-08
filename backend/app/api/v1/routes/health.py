"""Health/readiness endpoint."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.deps import get_repository
from app.core.config import Settings, get_settings
from app.repositories.base import PlayerRepository
from app.schemas.common import HealthResponse

router = APIRouter(tags=["system"])


@router.get("/health", response_model=HealthResponse)
def health(
    repository: PlayerRepository = Depends(get_repository),
    settings: Settings = Depends(get_settings),
) -> HealthResponse:
    return HealthResponse(
        status="ok",
        service=settings.project_name,
        version=settings.version,
        players_loaded=len(repository.list_all()),
    )
