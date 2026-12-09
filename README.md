![Graphite Tracker home page](.images/home.png)

# Graphite Tracker

One library for what you watch, read and play: movies, TV, anime, manga, manhwa and games. Live at https://graphite-tracker.project-graphite.com.

## What it does

- Search every category at once, browse Discover pages with genre, year and sort filters, or paste a TMDB, MangaDex, IGDB or RAWG link to open a title.
- Title pages with ratings, cast and crew, and trailer links.
- A personal library with planned, in progress, completed and dropped lists, plus progress per category (episodes, chapters and volumes, or hours and platforms).
- Rate and review what you finish, and keep your profile private or make it public.
- Release notifications and optional email digests for titles that are still coming out.
- Import Mihon and AniYomi backups.
- Adult content is hidden by default; each reader can allow it, and the system manager can turn it off for the whole site.
- Moderation tools for administrators and one system manager.

## How it works

```mermaid
flowchart LR
  B[Browser<br/>React + Vite] -->|REST /api/v1| S[Server<br/>NestJS]
  S --> P[(PostgreSQL<br/>Prisma)]
  S --> R[(Redis<br/>cache, rate limits)]
  S -->|titles and artwork| M[TMDB, AniList, MangaDex,<br/>MangaUpdates, IGDB or RAWG]
  S -->|email| E[SMTP]
```

The server fetches titles from the metadata sources, caches them in Redis and keeps libraries, reviews and accounts in PostgreSQL. In production one Node image serves the React app and the API. TMDB covers movies, TV and anime, AniList anime, MangaDex and MangaUpdates manga and manhwa, and IGDB or RAWG games.

## Walkthrough

![Search results for "dune"](.images/search.png)

Search any title, or paste a link from a source.

![Title page for Dune](.images/title.png)

Open a title for its rating, trailers, cast and crew, then sign in to add it to your library.

## Run it

You need Docker with Compose. Add a TMDB read access token to `.env` to load movies, TV and anime; games need `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`, or `RAWG_API_KEY` with `GAME_SOURCE=rawg`.

```sh
cp .env.example .env
docker compose up -d --build --renew-anon-volumes --remove-orphans
```

- App: http://localhost:4004
- API: http://localhost:4002/api/v1
- Mail (verification and reset emails): http://localhost:4025

Checks, from `app/`:

```sh
npm ci
npm run lint
npm test
npm run build
```

The system manager is appointed from a shell inside the running server container; no page or API call can grant the role. Register and verify the account first, then run:

```sh
docker compose exec server npm run system-manager:grant --workspace server -- you@example.com
```

Add `--transfer` to hand the role over.

## Project layout

| Path | What is in it |
| :--- | :--- |
| `app/frontend/` | React browser app |
| `app/server/` | NestJS API, Prisma schema and migrations |
| `compose.yaml` | Local stack with Postgres, Redis and Mailpit |

Movie, TV and anime data comes from [TMDB](https://www.themoviedb.org/); this product uses the TMDB API but is not endorsed or certified by TMDB. Part of [Project Graphite](https://project-graphite.com). Licensed under [MIT](LICENSE).
