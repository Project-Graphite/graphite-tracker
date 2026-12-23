# Configuration

Settings are environment variables. `.env.example` lists the ones used locally and `.env.production.example` the ones `compose.prod.yaml` reads; values are not repeated here.

## Variables

| Variable | Purpose |
| :--- | :--- |
| `AUTH_ACCESS_TOKEN_SECRET` | Signs access tokens. Required in production. |
| `SIGNUP_MODE` | `open` (default), `invite` or `closed`. Any other value stops the server at start. Sign-up stays open until one account has been verified. |
| `INVITED_EMAILS` | Comma-separated addresses that may register while `SIGNUP_MODE` is `invite`. |
| `POSTGRES_PASSWORD`, `WEB_PORT` | Read by `compose.prod.yaml` only: the database password and the local port, `3000` by default. |
| `DATABASE_URL`, `REDIS_URL` | PostgreSQL and Redis connections. |
| `APP_URL`, `AUTH_TRUSTED_ORIGINS` | Public address of the app and the origins trusted for sign-in. |
| `EMAIL_HOST`, `EMAIL_PORT`, `DEFAULT_FROM_EMAIL` | Outgoing mail. `EMAIL_PORT` defaults to `587` in production. |
| `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | Optional SMTP sign-in. |
| `TMDB_READ_ACCESS_TOKEN` | TMDB access for movies, television and TMDB anime. |
| `GAME_SOURCE` | `igdb` (default) or `rawg`. Any other value stops the server at start. |
| `IGDB_CLIENT_ID`, `IGDB_CLIENT_SECRET` | IGDB credentials. |
| `RAWG_API_KEY` | RAWG key. |
| `DISABLED_SOURCES` | Comma-separated source keys to switch off: `tmdb`, `mangadex`, `igdb`, `rawg`, plus `anilist` and `mangaupdates`. |

## Sources per category

| Category | Connectors |
| :--- | :--- |
| Movies, TV | TMDB |
| Anime | AniList, TMDB |
| Manga, manhwa | MangaUpdates, MangaDex |
| Games | IGDB or RAWG, chosen by `GAME_SOURCE` |

For each category the first enabled connector in this order is the default: AniList, TMDB, MangaUpdates, MangaDex, IGDB, RAWG. Readers can choose global or per-category preferences in Settings, Sources.

See also [Architecture](architecture.md).
