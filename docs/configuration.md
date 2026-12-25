# Configuration

Configuration of Graphite Tracker is a set of environment variables read by the server, plus a few values fixed in code.

`.env.example` lists the variables used locally, which `compose.yaml` passes to the `server` service. `.env.production.example` lists the ones `compose.prod.yaml` reads. Values are not repeated here.

## Environment variables

| Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `AUTH_ACCESS_TOKEN_SECRET` | string | None (required) | Signs access tokens and unsubscribe tokens. The server does not start without it. `compose.yaml` supplies a local fallback value. |
| `AUTH_TRUSTED_ORIGINS` | comma-separated list | Empty | Origins allowed by CORS (with credentials) and accepted on `refresh`, `logout` and password change requests. |
| `SIGNUP_MODE` | `open`, `invite` or `closed` | `open` | Who may register. Any other value stops the server at start. Sign-up stays open until one account has been verified. |
| `INVITED_EMAILS` | comma-separated list | Empty | Addresses that may register while `SIGNUP_MODE` is `invite`. |
| `DATABASE_URL` | connection string | None (required) | PostgreSQL connection used by Prisma. |
| `REDIS_URL` | connection string | `redis://localhost:6379` | Redis connection for the connector cache and rate limits. |
| `APP_URL` | URL | None (required for mail) | Public address of the app. Links in emails are built from it. |
| `PORT` | number | `3000` | Port the server listens on, on `0.0.0.0`. |
| `NODE_ENV` | string | Unset | When `production`, the refresh cookie is sent with the `secure` flag. |
| `EMAIL_HOST` | string | Unset | SMTP host. When unset, email is not configured and digests are not sent. |
| `EMAIL_PORT` | number | `587` | SMTP port. `compose.yaml` sets `1025` for Mailpit. |
| `DEFAULT_FROM_EMAIL` | string | None (required for mail) | Sender address of outgoing email. |
| `EMAIL_HOST_USER` | string | Unset | Optional SMTP user. SMTP authentication is used only when it is set. |
| `EMAIL_HOST_PASSWORD` | string | Unset | Optional SMTP password, paired with `EMAIL_HOST_USER`. |
| `TMDB_READ_ACCESS_TOKEN` | string | Unset | TMDB read access token. Without it TMDB requests fail with `TMDB is not configured`. |
| `GAME_SOURCE` | `igdb` or `rawg` | `igdb` | Selects the games connector. Any other value stops the server at start. |
| `IGDB_CLIENT_ID`, `IGDB_CLIENT_SECRET` | string | Unset | IGDB credentials. The IGDB connector is enabled only when both are set and `GAME_SOURCE` is `igdb`. |
| `RAWG_API_KEY` | string | Unset | RAWG key. The RAWG connector is enabled only when it is set and `GAME_SOURCE` is `rawg`. |
| `DISABLED_SOURCES` | comma-separated list | Empty | Source keys to switch off: `anilist`, `tmdb`, `mangaupdates`, `mangadex`, `igdb`, `rawg`. |
| `POSTGRES_PASSWORD` | string | None (required) | `compose.prod.yaml` only. Password of its database. |
| `WEB_PORT` | number | `3000` | `compose.prod.yaml` only. Local port the reverse proxy forwards to. |
| `VITE_API_ORIGIN` | URL | `http://localhost:3000` | Frontend development server only. Origin the Vite proxy forwards `/api` to. |

## Sources per category

| Category | Connectors | Key needed |
| :--- | :--- | :--- |
| `movie`, `tv` | TMDB | `TMDB_READ_ACCESS_TOKEN` |
| `anime` | AniList, TMDB | None for AniList |
| `manga`, `manhwa` | MangaUpdates, MangaDex | None |
| `game` | IGDB or RAWG, selected by `GAME_SOURCE` | IGDB credentials or `RAWG_API_KEY` |

For a category, the first enabled connector in this order is the default: AniList, TMDB, MangaUpdates, MangaDex, IGDB, RAWG. The system manager can choose a site default per category, and readers can set global or per-category preferences in Settings, Sources. See [Catalogue and sources](features/catalogue.md).

## Values fixed in code

| Setting | Value |
| :--- | :--- |
| Access token lifetime | 15 minutes |
| Refresh session lifetime | 30 days |
| Email verification and email change link lifetime | 24 hours |
| Password reset link lifetime | 1 hour |
| Password length | 12 to 128 characters |
| Handle | 3 to 32 characters: letters, numbers, `-` and `_`, starting and ending with a letter or number |
| Backup upload limit | 50 MiB |
| Scheduler interval | 15 minutes |

Rate limits are listed in the [HTTP API reference](reference/http-api.md#rate-limits).

## Files

| Path | Purpose |
| :--- | :--- |
| `.env` | Local environment file created from `.env.example`. Ignored by git. |
| `.env.production` | Environment file for your own copy, created from `.env.production.example`. Ignored by git. |
| `compose.yaml` | Local services, ports and environment. |
| `compose.prod.yaml` | Production stack for your own copy. |
| `app/server/prisma/schema.prisma` | Database schema. |
| `app/server/prisma/migrations/` | Committed migrations. |
| `graphite-tracker-imports` under the operating system temporary directory | Temporary storage of uploaded backup files. |
