"""Unit tests for the ranking engine."""
from __future__ import annotations

import pytest

from app.schemas.ranking import MetricWeight, NormalizationStrategy, RankingProfile
from app.services.ranking_service import RankingService
from tests.conftest import InMemoryPlayerRepository, make_player


def _profile(**overrides: object) -> RankingProfile:
    defaults: dict[str, object] = {
        "position": "Forward",
        "metrics": [MetricWeight(key="goals_per90", weight=1.0)],
    }
    defaults.update(overrides)
    return RankingProfile(**defaults)


def test_best_fit_player_ranks_first(sample_repository: InMemoryPlayerRepository) -> None:
    service = RankingService(sample_repository)
    profile = _profile(metrics=[MetricWeight(key="goals_per90", weight=1.0)])

    response = service.rank(profile)

    assert response.results[0].player.id == "striker"
    assert response.results[0].rank == 1
    assert response.results[0].overall_score >= response.results[-1].overall_score


def test_weights_shift_the_winner(sample_repository: InMemoryPlayerRepository) -> None:
    """Emphasising assists should promote the playmaker over the pure striker."""
    service = RankingService(sample_repository)
    profile = _profile(metrics=[MetricWeight(key="assists_per90", weight=1.0)])

    response = service.rank(profile)

    assert response.results[0].player.id == "creator"


def test_scores_are_bounded_and_breakdown_sums_to_100(
    sample_repository: InMemoryPlayerRepository,
) -> None:
    service = RankingService(sample_repository)
    profile = _profile(
        metrics=[
            MetricWeight(key="goals_per90", weight=0.7),
            MetricWeight(key="assists_per90", weight=0.3),
        ]
    )

    response = service.rank(profile)

    for entry in response.results:
        assert 0.0 <= entry.overall_score <= 100.0
        if entry.overall_score > 0:
            total_pct = sum(item.contribution_pct for item in entry.score_breakdown)
            assert total_pct == pytest.approx(100.0, abs=0.5)


def test_filters_restrict_the_candidate_pool(
    sample_repository: InMemoryPlayerRepository,
) -> None:
    service = RankingService(sample_repository)

    by_age = service.rank(_profile(age_max=30))
    assert all(entry.player.age <= 30 for entry in by_age.results)
    assert "veteran" not in {entry.player.id for entry in by_age.results}

    by_league = service.rank(_profile(leagues=["La Liga"]))
    assert {entry.player.id for entry in by_league.results} == {"winger"}


def test_missing_metric_is_imputed_not_crashed() -> None:
    """Players with a missing metric are imputed with the pool median and flagged."""
    repository = InMemoryPlayerRepository(
        [
            make_player("a", "Complete", goals=10, key_passes=None),
            make_player("b", "Also complete", goals=8, key_passes=4),
            make_player("c", "Third", goals=6, key_passes=2),
        ]
    )
    service = RankingService(repository)
    profile = _profile(metrics=[MetricWeight(key="key_passes_per90", weight=1.0)])

    response = service.rank(profile)

    imputed = {
        entry.player.id: entry.score_breakdown[0].imputed for entry in response.results
    }
    assert imputed["a"] is True
    assert imputed["b"] is False


def test_empty_pool_returns_no_results(sample_repository: InMemoryPlayerRepository) -> None:
    service = RankingService(sample_repository)
    response = service.rank(_profile(position="Goalkeeper"))
    assert response.total_candidates == 0
    assert response.results == []


def test_z_score_strategy_produces_valid_ranking(
    sample_repository: InMemoryPlayerRepository,
) -> None:
    service = RankingService(sample_repository)
    profile = _profile(
        metrics=[MetricWeight(key="goals_per90", weight=1.0)],
        normalization=NormalizationStrategy.Z_SCORE,
    )
    response = service.rank(profile)
    assert response.results[0].player.id == "striker"
