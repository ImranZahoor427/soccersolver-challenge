"""Player browsing and detailed-profile endpoints."""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.api.deps import get_player_service
from app.schemas.common import Page
from app.schemas.player import PlayerDetail, PlayerSummary
from app.services.player_service import PlayerService

router = APIRouter(prefix="/players", tags=["players"])


@router.get("", response_model=Page[PlayerSummary])
def list_players(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    position: Optional[str] = Query(default=None),
    league: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None, description="Match on player or club name"),
    service: PlayerService = Depends(get_player_service),
) -> Page[PlayerSummary]:
    return service.list_players(
        page=page, size=size, position=position, league=league, search=search
    )


@router.get("/{player_id}", response_model=PlayerDetail)
def get_player(
    player_id: str,
    service: PlayerService = Depends(get_player_service),
) -> PlayerDetail:
    """Full profile with each metric contextualised against positional peers."""
    return service.get_detail(player_id)
