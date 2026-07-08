"""Aggregates all v1 routers under a single prefix."""
from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.routes import health, meta, players, rankings

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(meta.router)
api_router.include_router(players.router)
api_router.include_router(rankings.router)
