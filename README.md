# SoccerSolver — Scouting Dashboard

A full-stack scouting tool that lets a club **define the player profile they are looking for**
and returns a **ranked shortlist of candidates ordered by fit**, with a transparent explanation of
*why* each player scores the way they do.

Built for the SoccerSolver full-stack technical challenge.

- **Backend:** FastAPI + Pydantic v2 (clean, layered architecture)
- **Frontend:** React + TypeScript + Vite + TailwindCSS + React Query + Recharts
- **Data:** real Big-5 European league player stats (FBref, 2020–21 season)
- **Runs with a single command:** `docker compose up`

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Ranking Algorithm](#ranking-algorithm)
- [Data](#data)
- [Assumptions](#assumptions)
- [Trade-offs](#trade-offs)
- [Future Improvements](#future-improvements)
- [Running Locally](#running-locally)
- [API Endpoints](#api-endpoints)
- [Folder Structure](#folder-structure)
- [Testing](#testing)

---

## Project Overview

A sporting director's most common question is: *"Which players in the market fit the profile I am
looking for?"* This app answers it in three views:

1. **Define the target profile** — position (required), age range, leagues of interest, and a set of
   configurable performance metrics with adjustable importance.
2. **Candidate ranking** — an ordered list of players with a visible fit score and a per-metric
   breakdown that communicates *why* each player ranks where they do.
3. **Detailed player profile** — full player data, a percentile radar comparing the player to
   positional peers in the same league, and a clear indication of which target metrics the player
   meets and which they do not.

## Features

- Profile builder with position, age, league and **weighted metric** selection.
- Two normalisation strategies (**Min-Max** and **Z-score/percentile**) exposed to the user.
- Fit score (0–100) plus a **stacked contribution breakdown** per player.
- Percentile radar and per-metric comparison vs. positional peers in the same league.
- **Profile-fit panel** connecting the defined profile to the player's real data.
- Player search with debounced text search, filters and pagination.
- Graceful handling of missing metrics (median imputation, flagged in the UI).
- Fully typed end to end; OpenAPI docs at `/docs`.

## Tech Stack

| Layer     | Choices                                                                       |
| --------- | ----------------------------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Vite, React Router, TanStack Query, Axios, Tailwind, Recharts, Lucide |
| Backend   | FastAPI, Pydantic v2, pydantic-settings, Uvicorn                              |
| Tooling   | Pytest, ESLint, Docker, Nginx                                                 |

## Architecture

The backend follows a **layered clean architecture** where each layer has a single responsibility
and dependencies point inward:

```
Routes (api/)  ->  Services (services/)  ->  Repositories (repositories/)  ->  Domain (models/)
     |                    |                          |
  HTTP only         business logic           data access (abstracted)
```

- **Routes** (`app/api/v1`) only parse/validate requests and delegate. No business logic lives here.
- **Services** (`app/services`) hold all scoring, ranking and comparison logic. They are
  framework-agnostic and consume/return schemas and domain models.
- **Repositories** (`app/repositories`) abstract data access behind an interface. The CSV
  implementation loads the dataset once into memory; swapping in a database only means implementing
  `list_all` / `get_by_id`.
- **Domain** (`app/models`) is plain dataclasses plus a **metric registry** — a single source of
  truth describing how each metric is derived from a player (used by both the ranker and the
  comparison view).
- **Config** via `BaseSettings`, centralised **logging**, structured **exception handling** and a
  **health** endpoint round it out. Dependency injection wires everything in `app/api/deps.py`.

The frontend mirrors this separation of concerns:

- `api/` — Axios client + typed endpoint functions (base URL from env, never hardcoded).
- `types/` — a TypeScript mirror of the API contract.
- `hooks/` — React Query hooks (`useFilters`, `useRanking`, `usePlayers`, `usePlayerDetail`).
- `features/` — self-contained slices (`profile`, `detail`) with their own state and logic.
- `components/` + `components/ui/` — reusable presentational components and primitives.
- `pages/`, `layouts/`, `routes/` — routing and composition.

## Ranking Algorithm

The ranker turns a profile into an ordered list. It lives entirely in
[`app/services/ranking_service.py`](backend/app/services/ranking_service.py) and
[`app/services/normalization.py`](backend/app/services/normalization.py) — **never in the routes**.

### 1. Filter the candidate pool

Players are filtered by position (required), age range, leagues and a minimum-minutes threshold.

### 2. Put metrics on a comparable footing (per-90)

Raw counting stats favour players who simply played more. Every counting stat is converted to a
**per-90-minutes** rate before comparison:

```
value_per90 = raw_value × 90 / minutes_played
```

Rate metrics that are already scale-independent (e.g. pass completion %) are used as-is.

### 3. Normalise each metric to [0, 1]

Goals per 90 (~0–1) and touches per 90 (~0–100) live on completely different scales, so each metric
column is normalised across the candidate pool. Two strategies are offered:

- **Min-Max** (default) — intuitive linear scaling:

  ```
  norm = (x − min) / (max − min)
  ```

- **Z-score → percentile** — standardise, then map through the normal CDF (Φ). This is far more
  **resistant to a single extreme outlier** compressing everyone else toward zero:

  ```
  z = (x − mean) / stddev
  norm = Φ(z)            # 0..1, i.e. the player's percentile
  ```

A degenerate column where every value is equal maps to a neutral `0.5` for everyone.

### 4. Apply user weights

The weights a user assigns express **relative importance**, so they are normalised to sum to 1:

```
w'_i = w_i / Σ_j w_j
```

### 5. Score and explain

```
overall_score = 100 × Σ_i ( w'_i × norm_i )
```

Each player's `score_breakdown` reports, per metric, the raw value, normalised value, percentile in
the pool, and its **share of the final score**:

```
contribution_i      = w'_i × norm_i
contribution_pct_i  = contribution_i / Σ_j contribution_j × 100
```

Example breakdown:

```
Goals per 90 .......... 64%   (99th pct)
xA per 90 ............. 25%   (93rd pct)
Key passes per 90 ..... 11%   (77th pct)
```

### How the algorithm answers the challenge's questions

- **Different scales (goals vs. passes)?** Per-90 conversion + normalisation to a common [0, 1] range
  means magnitude never decides influence — weights do.
- **How do user-marked priorities affect weighting?** Weights are normalised to sum to 1 and multiply
  each normalised metric; the breakdown shows the resulting share transparently.
- **Incomplete data on a metric?** Missing values are imputed with the **pool median** (a neutral
  estimate) and **flagged** (`imputed: true`), surfaced as an "est." tag in the UI, so a missing stat
  neither crashes nor unfairly rewards/penalises a player.
- **Preventing one huge metric from dominating?** Two mechanisms: (a) normalisation caps every metric
  at 1.0 regardless of raw magnitude, and (b) the Z-score/percentile strategy prevents a lone outlier
  from flattening the rest of the distribution.

### Detail-view comparison

For the player profile, each metric is contextualised against **positional peers in the same league**:
we report the player's value, the peer average, and the player's percentile within that peer group.
The radar plots these percentiles against the 50th-percentile (median) ring.

## Data

- **Source:** FBref (StatsBomb/StatsPerform) Big-5 European league outfield player stats for the
  **2020–21** season, via Edd Webster's public
  [`football_analytics`](https://github.com/eddwebster/football_analytics) archive.
- **Scope:** 2,822 players across the Premier League, La Liga, Serie A, Bundesliga and Ligue 1.
- **Preparation:** [`scripts/prepare_dataset.py`](scripts/prepare_dataset.py) selects the relevant
  columns, converts encodings, derives primary position, and writes the tidy
  [`backend/app/data/players.csv`](backend/app/data/players.csv) that ships with the app. The raw
  source file is kept in `scripts/` for full reproducibility.

## Assumptions

- A single completed season is sufficient to demonstrate the tool; the season is fixed, not live.
- **Goalkeepers** are retained in the dataset but the metric set targets outfield performance, so GK
  ranking is not meaningful (position filtering keeps them out of outfield searches).
- Players with very few minutes produce noisy per-90 values, so a **minimum-minutes** filter (default
  450) is applied; the user can adjust it.
- **Market value** is not present in this FBref export; the field is modelled as optional and shown as
  `N/A` rather than fabricated.
- A player's "primary" position is the first listed on FBref (e.g. `FW,MF` → Forward).

## Trade-offs

- **CSV in memory vs. a database.** The dataset is small and read-only, so an in-memory repository is
  simpler and faster. Access is abstracted behind an interface, so a DB can be dropped in later.
- **Median imputation vs. exclusion.** Median imputation keeps players with one missing metric in the
  ranking (flagged) rather than discarding them; it can slightly flatter/penalise incomplete profiles.
- **Per-90 vs. absolute output.** Per-90 rewards efficiency and fairness across minutes, but can
  over-rate small-sample players — mitigated by the minutes filter.
- **Weights as relative importance.** Normalising weights to sum to 1 makes them intuitive but means
  absolute weight values don't map to fixed score points.
- **Bundle size.** Recharts is heavy, so the detail view is code-split into its own chunk to keep the
  initial load small.

## Future Improvements

- Multi-season and live data ingestion; add market value via a Transfermarkt join.
- Position-specific metric presets (e.g. "ball-playing centre-back", "target man").
- Percentile normalisation *within the peer group* rather than the filtered pool for scoring.
- Saved/shareable profiles and side-by-side player comparison.
- Persist data in Postgres with a proper query layer; add caching for ranking requests.
- More automated tests (frontend component/e2e) and CI.

## Running Locally

### Using Docker (recommended)

```bash
docker compose up --build
```

Then open:

- **App:** http://localhost:8080
- **API docs:** http://localhost:8000/docs

No further steps are needed — the dataset ships with the image and the frontend is configured to talk
to the backend on `localhost:8000`.

### Without Docker

**Backend** (Python 3.11+ recommended):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # optional; defaults work out of the box
uvicorn app.main:app --reload --port 8000
```

**Frontend** (Node 20+):

```bash
cd frontend
cp .env.example .env            # sets VITE_API_URL=http://localhost:8000/api/v1
npm install
npm run dev                     # http://localhost:5173
```

## API Endpoints

Base URL: `/api/v1`

| Method | Path                 | Description                                                        |
| ------ | -------------------- | ------------------------------------------------------------------ |
| GET    | `/health`            | Service status and number of players loaded.                       |
| GET    | `/meta/filters`      | Options for the profile form: positions, leagues, metrics, ages.   |
| GET    | `/players`           | Paginated player list. Query: `page`, `size`, `position`, `league`, `search`. |
| GET    | `/players/{id}`      | Full player profile with per-metric peer comparison (404 if absent). |
| POST   | `/rankings`          | Score and rank candidates for a target profile (see body below).   |

**`POST /api/v1/rankings` request body:**

```json
{
  "position": "Forward",
  "age_min": 20,
  "age_max": 29,
  "leagues": ["Premier League", "La Liga"],
  "min_minutes": 900,
  "metrics": [
    { "key": "goals_per90", "weight": 0.5 },
    { "key": "xa_per90", "weight": 0.3 },
    { "key": "key_passes_per90", "weight": 0.2 }
  ],
  "normalization": "min_max",
  "limit": 50
}
```

Each result includes `overall_score` and a `score_breakdown` array (weight, raw value, normalised
value, percentile, contribution and contribution %) per metric. Invalid profiles return `422`.

## Folder Structure

```
root/
├── backend/
│   ├── app/
│   │   ├── api/            # routers (v1) + dependency injection
│   │   ├── core/           # config, logging, exceptions
│   │   ├── models/         # domain model + metric registry
│   │   ├── repositories/   # data-access abstraction (CSV impl)
│   │   ├── schemas/        # Pydantic request/response models
│   │   ├── services/       # ranking, normalization, comparison, metadata
│   │   ├── data/           # players.csv (ships with the app)
│   │   └── main.py         # app factory
│   ├── tests/              # ranking unit tests + API smoke tests
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/            # axios client + endpoints
│   │   ├── components/     # reusable UI (+ ui/ primitives)
│   │   ├── features/       # profile & detail feature slices
│   │   ├── hooks/          # React Query hooks
│   │   ├── layouts/        # shell + navbar
│   │   ├── pages/          # Home, Ranking, Search, PlayerDetail
│   │   ├── routes/         # router config
│   │   ├── types/          # API types
│   │   └── utils/          # formatting & colour helpers
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── scripts/                # dataset preparation + raw source
├── docker-compose.yml
├── README.md
└── LICENSE
```

## Testing

Backend tests cover the ranking engine (including the challenge's requirement that *the most fitting
player appears first*), the normalisation maths, missing-data handling, and an API smoke test.

```bash
cd backend
pip install -r requirements-dev.txt
pytest
```
