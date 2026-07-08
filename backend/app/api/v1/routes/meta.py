"""Metadata endpoints powering the profile form (positions, leagues, metrics)."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.deps import get_meta_service
from app.schemas.meta import FilterOptions
from app.services.meta_service import MetaService

router = APIRouter(prefix="/meta", tags=["meta"])


@router.get("/filters", response_model=FilterOptions)
def get_filters(service: MetaService = Depends(get_meta_service)) -> FilterOptions:
    """Return every option a client needs to build a scouting profile."""
    return service.filter_options()
