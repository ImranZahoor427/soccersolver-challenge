"""Unit tests for the normalisation primitives."""
from __future__ import annotations

from app.services import normalization


def test_min_max_scale_maps_to_unit_range() -> None:
    assert normalization.min_max_scale([0.0, 5.0, 10.0]) == [0.0, 0.5, 1.0]


def test_flat_column_is_neutral() -> None:
    assert normalization.min_max_scale([7.0, 7.0, 7.0]) == [0.5, 0.5, 0.5]
    assert normalization.z_score_scale([7.0, 7.0, 7.0]) == [0.5, 0.5, 0.5]


def test_z_score_scale_is_bounded_and_ordered() -> None:
    scaled = normalization.z_score_scale([1.0, 2.0, 3.0, 100.0])
    assert all(0.0 <= value <= 1.0 for value in scaled)
    assert scaled == sorted(scaled)


def test_z_score_resists_outlier_domination() -> None:
    """A single extreme value should not crush the rest toward zero as min-max does."""
    values = [1.0, 2.0, 3.0, 100.0]
    min_max = normalization.min_max_scale(values)
    z_score = normalization.z_score_scale(values)
    assert min_max[1] < 0.02  # the '2.0' is squashed almost to zero
    assert z_score[1] > min_max[1]


def test_median_or_ignores_missing() -> None:
    assert normalization.median_or([None, 2.0, 4.0, None]) == 3.0
    assert normalization.median_or([None, None], fallback=1.5) == 1.5


def test_percentile_ranks() -> None:
    ranks = normalization.percentile_ranks([10.0, 20.0, 30.0, 40.0])
    assert ranks[0] < ranks[-1]
    assert ranks[-1] == 87.5
