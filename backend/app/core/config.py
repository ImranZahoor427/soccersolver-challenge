"""Application configuration sourced from environment variables."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

APP_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    """Runtime configuration. Values are overridable via environment or a .env file."""

    project_name: str = "SoccerSolver Scouting API"
    api_v1_prefix: str = "/api/v1"
    version: str = "1.0.0"

    dataset_path: str = "data/players.csv"
    log_level: str = "INFO"

    # Minimum minutes played for a player to be eligible by default. Filters out
    # tiny-sample per-90 noise (e.g. one goal in a 10-minute cameo).
    default_min_minutes: int = 450

    # Comma-separated list of allowed browser origins for CORS.
    cors_origins: str = "http://localhost:5173,http://localhost:8080,http://localhost:3000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def dataset_file(self) -> Path:
        """Absolute path to the dataset, resolved relative to the app package when needed."""
        path = Path(self.dataset_path)
        return path if path.is_absolute() else APP_DIR / path

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Cached settings accessor so the environment is parsed once per process."""
    return Settings()
