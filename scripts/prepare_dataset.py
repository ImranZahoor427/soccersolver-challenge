"""Transform the raw FBref Big-5 season export into the tidy dataset the API consumes.

Source (public, legal to redistribute for analysis):
    Edd Webster's `football_analytics` archive of FBref / StatsBomb season data.
    https://github.com/eddwebster/football_analytics
    File: data/fbref/raw/outfield/Big-5-European-Leagues/2020-2021/
          fbref_outfield_player_stats_Big-5-European-Leagues_2020-2021_latest.csv
    Season: 2020-2021 (complete), Big 5 European leagues, outfield players.

The raw file carries ~180 columns with duplicated headers and encoded country
prefixes. This script selects the metrics we care about, normalises the naming,
and writes a small, self-describing CSV that is committed to the repository so
the application boots with zero manual data steps.

Run:
    python scripts/prepare_dataset.py
"""
from __future__ import annotations

import re
import unicodedata
from pathlib import Path

import pandas as pd

RAW_PATH = Path(__file__).parent / "fbref_big5_2020_2021_raw.csv"
OUT_PATH = Path(__file__).parents[1] / "backend" / "app" / "data" / "players.csv"

# Raw column -> tidy column. Only these columns survive into the app dataset.
COLUMN_MAP: dict[str, str] = {
    "Player": "name",
    "Nation": "nationality",
    "Pos": "position_raw",
    "Squad": "club",
    "Comp": "league_raw",
    "Age": "age",
    "MP": "matches",
    "Min": "minutes",
    "Gls": "goals",
    "Ast": "assists",
    "xG": "xg",
    "xA": "xa",
    "Sh": "shots",
    "SoT": "shots_on_target",
    "Cmp": "passes_completed",
    "Att": "passes_attempted",
    "Cmp%": "pass_completion_pct",
    "PrgDist": "progressive_pass_distance",
    "KP": "key_passes",
    "Prog": "progressive_passes",
    "Tkl": "tackles",
    "Int": "interceptions",
    "Blocks": "blocks",
    "Touches": "touches",
    "Carries": "carries",
    "Won": "aerials_won",
}

NUMERIC_COLUMNS = [
    "age", "matches", "minutes", "goals", "assists", "xg", "xa", "shots",
    "shots_on_target", "passes_completed", "passes_attempted",
    "pass_completion_pct", "progressive_pass_distance", "key_passes",
    "progressive_passes", "tackles", "interceptions", "blocks", "touches",
    "carries", "aerials_won",
]

POSITION_LABELS = {"GK": "Goalkeeper", "DF": "Defender", "MF": "Midfielder", "FW": "Forward"}


def fix_mojibake(value: str) -> str:
    """Repair text that was UTF-8 decoded as Latin-1 (e.g. 'AlcÃ¡ntara' -> 'Alcántara')."""
    try:
        return value.encode("latin-1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return value


def slugify(value: str) -> str:
    """Return a URL-safe, ASCII-only slug for player identifiers."""
    normalised = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", normalised.lower()).strip("-")


def strip_country_prefix(value: str) -> str:
    """FBref prefixes leagues/nations with a country code (e.g. 'eng Premier League')."""
    return value.split(" ", 1)[1] if " " in value else value


def primary_position(raw: str) -> str:
    """Collapse multi-position players (e.g. 'FW,MF') to their primary role label."""
    code = str(raw).split(",")[0].strip()
    return POSITION_LABELS.get(code, "Unknown")


def build_dataset(raw: pd.DataFrame) -> pd.DataFrame:
    frame = raw[list(COLUMN_MAP)].rename(columns=COLUMN_MAP).copy()

    for column in NUMERIC_COLUMNS:
        frame[column] = pd.to_numeric(frame[column], errors="coerce")

    frame["position"] = frame["position_raw"].map(primary_position)
    frame["league"] = frame["league_raw"].map(strip_country_prefix)
    frame["nationality"] = frame["nationality"].map(strip_country_prefix)

    for text_column in ("name", "club", "league", "nationality"):
        frame[text_column] = frame[text_column].map(fix_mojibake)

    frame = frame[frame["position"] != "Unknown"]
    frame = frame.dropna(subset=["age", "minutes"])
    frame = frame[frame["minutes"] > 0]

    frame["id"] = [
        f"{slugify(name)}-{slugify(club)}"
        for name, club in zip(frame["name"], frame["club"])
    ]
    frame = frame.drop_duplicates(subset="id")

    frame["age"] = frame["age"].astype(int)
    frame["matches"] = frame["matches"].astype(int)
    frame["minutes"] = frame["minutes"].astype(int)

    ordered = ["id", "name", "position", "club", "league", "nationality"] + NUMERIC_COLUMNS
    return frame[ordered].sort_values("name").reset_index(drop=True)


def main() -> None:
    raw = pd.read_csv(RAW_PATH, encoding="utf-8", skip_blank_lines=True)
    raw = raw[raw["Player"] != "Player"]  # drop repeated header rows
    dataset = build_dataset(raw)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    dataset.to_csv(OUT_PATH, index=False)
    print(f"Wrote {len(dataset)} players to {OUT_PATH.relative_to(OUT_PATH.parents[2])}")


if __name__ == "__main__":
    main()
