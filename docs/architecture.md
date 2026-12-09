# Architecture

Graphite Tracker is a NestJS API and a React application, backed by PostgreSQL and Redis, that fetches title metadata from external sources.

![Architecture overview](images/architecture.png)

## Components

| Component | Technology | Responsibility |
| :--- | :--- | :--- |
| Frontend | React 19, Vite, React Router, Material UI, Tailwind CSS, `@project-graphite/ui` | Browser application in `app/frontend`. Calls the API under `/api/v1`. |
| Server | NestJS 12 on Node, Express | REST API in `app/server`. In production it also serves the built frontend. |
| Database | PostgreSQL through Prisma 7 | Accounts, catalogue, libraries, reviews, imports, notifications and site settings. |
| Cache | Redis | Connector response cache and rate-limit counters. |
| Connectors | TMDB, AniList, MangaUpdates, MangaDex, IGDB, RAWG | External metadata sources, one connector class per source. |
| Mail | Nodemailer over SMTP | Verification, reset and digest emails. Mailpit in local development. |

## API modules

The modules under `app/server/src` are `auth`, `catalog`, `library`, `reviews`, `imports`, `notifications`, `users` (profiles and settings), `admin`, `sources`, `site`, `mail`, `redis`, `prisma` and `health`. Request bodies and queries are validated globally with `whitelist` and `forbidNonWhitelisted`.

## Data flow

1. The browser sends a request to `/api/v1`. In development the Vite server proxies `/api` to the server.
2. The server authenticates the bearer access token where the route requires it, and applies the Redis-backed rate limit.
3. A catalogue request goes to the connector registry, which picks a connector, reads Redis, and calls the source only when the cached value is missing or stale.
4. Adding a title to a library stores the connector's details as a catalogue item with a source entry, then creates the library entry in PostgreSQL.
5. Reviews, profiles, imports and notifications read and write PostgreSQL through Prisma.

## Source connectors

Each connector in `app/server/src/sources` describes its categories, languages and capabilities, and implements search, browse, details and, where available, releases and link recognition. The registry resolves the connector for a category and caches results in Redis with a fresh and a stale window, serving stale data when a source fails. A shared HTTP service restricts requests to `https` and to the connector's own domains. See [Catalogue and sources](features/catalogue.md).

## Scheduler

A timer in the API process starts when the server starts and then runs every 15 minutes. Each run, in order:

1. Refreshes catalogue entries that are in a library and were last refreshed more than 7 days ago (25 per run).
2. Checks releases for followed titles (every six hours per entry).
3. Sends due email digests.
4. Removes old digests and old inbox notifications.

A run does not start while the previous run is still active. Backup imports run in the same process, with parsing in a worker thread, and expired imports are removed hourly.

## Storage

| Data | Location |
| :--- | :--- |
| Application data | PostgreSQL, schema in `app/server/prisma/schema.prisma` |
| Connector cache and rate-limit counters | Redis, with an in-process copy of up to 500 cache entries. When Redis is unavailable, the server keeps working from the in-process copy, and rate limits use an in-process counter. |
| Uploaded backup files | A temporary directory on the server, cleared at start |

A catalogue item can hold entries from several sources, which is how a library entry keeps working when a reader changes source. See the [data model](reference/data-model.md).
