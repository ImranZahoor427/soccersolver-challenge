"""Pure, side-effect-free normalisation helpers used by the ranking engine.

Different metrics live on wildly different scales (goals per 90 ~0-1 vs touches
per 90 ~0-100). Every strategy here maps a column of values onto a common [0, 1]
range so weights, not raw magnitudes, decide influence.
"""
from __future__ import annotations

import math
from statistics import fmean, median, pstdev
from typing import Optional


def median_or(values: list[Optional[float]], fallback: float = 0.0) -> float:
    """Median of the non-missing values, used to impute gaps."""
    present = [value for value in values if value is not None]
    return median(present) if present else fallback


def _normal_cdf(z: float) -> float:
    return 0.5 * (1.0 + math.erf(z / math.sqrt(2.0)))


def min_max_scale(values: list[float]) -> list[float]:
    """Linearly rescale to [0, 1]. A degenerate (flat) column maps to a neutral 0.5."""
    low, high = min(values), max(values)
    if high == low:
        return [0.5] * len(values)
    span = high - low
    return [(value - low) / span for value in values]


def z_score_scale(values: list[float]) -> list[float]:
    """Standardise, then map to [0, 1] via the normal CDF (i.e. a percentile).

    Compared to min-max this is far more resistant to a single extreme outlier
    compressing everyone else toward zero.
    """
    sigma = pstdev(values)
    if sigma == 0:
        return [0.5] * len(values)
    mean_value = fmean(values)
    return [_normal_cdf((value - mean_value) / sigma) for value in values]


def percentile_ranks(values: list[float]) -> list[float]:
    """Rank each value as a 0-100 percentile within its column (ties share a rank)."""
    count = len(values)
    if count <= 1:
        return [100.0] * count
    ranks: list[float] = []
    for value in values:
        below = sum(1 for other in values if other < value)
        equal = sum(1 for other in values if other == value)
        ranks.append(round((below + 0.5 * equal) / count * 100, 1))
    return ranks
