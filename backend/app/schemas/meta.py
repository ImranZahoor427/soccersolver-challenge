"""Metadata schemas describing the options available to the profile form."""
from __future__ import annotations

from pydantic import BaseModel


class MetricInfo(BaseModel):
    key: str
    label: str
    category: str
    description: str
    higher_is_better: bool


class FilterOptions(BaseModel):
    positions: list[str]
    leagues: list[str]
    metrics: list[MetricInfo]
    age_min: int
    age_max: int
