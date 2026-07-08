"""API smoke tests exercising the real endpoints against the bundled dataset."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import create_app

API = "/api/v1"


@pytest.fixture(scope="module")
def client() -> TestClient:
    with TestClient(create_app()) as test_client:
        yield test_client


def test_health(client: TestClient) -> None:
    response = client.get(f"{API}/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["players_loaded"] > 0


def test_filters_expose_options(client: TestClient) -> None:
    response = client.get(f"{API}/meta/filters")
    assert response.status_code == 200
    body = response.json()
    assert "Forward" in body["positions"]
    assert len(body["metrics"]) >= 2


def test_ranking_endpoint_returns_sorted_results(client: TestClient) -> None:
    profile = {
        "position": "Forward",
        "age_max": 30,
        "metrics": [
            {"key": "goals_per90", "weight": 0.6},
            {"key": "xa_per90", "weight": 0.4},
        ],
        "limit": 10,
    }
    response = client.post(f"{API}/rankings", json=profile)
    assert response.status_code == 200
    results = response.json()["results"]
    assert len(results) > 0
    scores = [entry["overall_score"] for entry in results]
    assert scores == sorted(scores, reverse=True)
    assert results[0]["rank"] == 1


def test_invalid_profile_is_rejected(client: TestClient) -> None:
    response = client.post(f"{API}/rankings", json={"position": "Forward", "metrics": []})
    assert response.status_code == 422


def test_player_detail_and_not_found(client: TestClient) -> None:
    listing = client.get(f"{API}/players", params={"position": "Forward", "size": 1}).json()
    player_id = listing["items"][0]["id"]

    detail = client.get(f"{API}/players/{player_id}")
    assert detail.status_code == 200
    body = detail.json()
    assert body["id"] == player_id
    assert len(body["comparisons"]) >= 2

    missing = client.get(f"{API}/players/does-not-exist")
    assert missing.status_code == 404
