<p align="center"><img src=".images/icon.png" width="96" alt="Graphite Tracker"></p>

<h1 align="center">Graphite Tracker</h1>

<p align="center">One library for what you watch, read and play.<br>Live at <a href="https://graphite-tracker.project-graphite.com">graphite-tracker.project-graphite.com</a>.</p>

<p align="center">
  <img src=".images/tour.webp" width="900" alt="A tour of Graphite Tracker: browsing recent movies and shows, searching for Dune, opening its page and looking through games">
</p>

It began as a placeholder, a page that existed only to prove that our pipeline could deploy something. Then I gave it a
job: everything I watch, read and play, in one list.

I thought the hard part would be the code. It was the data. I asked one source for popular TV and got talk shows and the
news. I added an adult filter and it hid Dandadan. In the end I measured what each source really returns, category by
category, before trusting any of them.

The honest ending is that I don't really use it. But I built it, it's live, and I plan to go back to it. The longer
version is in [Graphite Story](https://project-graphite.com/amr/blog/graphite-story), and the details are in
[the docs](docs/README.md).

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

## Host it yourself

`compose.prod.yaml` builds the production image and runs it with PostgreSQL and Redis. You need Docker with Compose, an SMTP server, and a reverse proxy that serves your address over HTTPS and forwards to `127.0.0.1:3000`.

```sh
cp .env.production.example .env.production   # then fill it in
docker compose --env-file .env.production -f compose.prod.yaml up -d --build
```

Compose refuses to start until `APP_URL`, `POSTGRES_PASSWORD`, `AUTH_ACCESS_TOKEN_SECRET`, `EMAIL_HOST` and `DEFAULT_FROM_EMAIL` are set. Generate the two secrets with `openssl rand -hex 32`; the database password goes into a connection URL, so keep it to letters and numbers. PostgreSQL stores that password the first time it starts, so changing it later needs an `ALTER USER` too.

Create and verify your own account first, then appoint yourself system manager:

```sh
docker compose --env-file .env.production -f compose.prod.yaml exec app npm run system-manager:grant --workspace server -- you@example.com
```

`SIGNUP_MODE` says who else may register:

| Mode | New accounts |
| :--- | :--- |
| `open` (default) | Anyone |
| `invite` | Only the addresses in `INVITED_EMAILS` |
| `closed` | None |

Until one account has been verified, sign-up is open in every mode, so make yours before you share the address. After changing `.env.production`, run the `up` command again. To update, pull the new code and run it too; database migrations apply at start.

## Project layout

| Path | What is in it |
| :--- | :--- |
| `app/frontend/` | React browser app |
| `app/server/` | NestJS API, Prisma schema and migrations |
| `compose.yaml` | Local stack with Postgres, Redis and Mailpit |
| `compose.prod.yaml` | Production stack for your own copy |

Movie, TV and anime data comes from [TMDB](https://www.themoviedb.org/); this product uses the TMDB API but is not endorsed or certified by TMDB. Part of [Project Graphite](https://project-graphite.com). Licensed under [MIT](LICENSE).
