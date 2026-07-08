"""Ranking endpoint: turns a scouting profile into an ordered candidate list."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.deps import get_ranking_service
from app.schemas.ranking import RankingProfile, RankingResponse
from app.services.ranking_service import RankingService

router = APIRouter(prefix="/rankings", tags=["rankings"])


@router.post("", response_model=RankingResponse)
def rank_candidates(
    profile: RankingProfile,
    service: RankingService = Depends(get_ranking_service),
) -> RankingResponse:
    """Score and order candidates by fit to the supplied target profile."""
    return service.rank(profile)
