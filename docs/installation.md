# Installation

Installation starts the local Graphite Tracker stack (API, frontend, PostgreSQL, Redis and Mailpit) with Docker Compose.

## Requirements

| Component | Version | Notes |
| :--- | :--- | :--- |
| Docker Desktop or Docker Engine | With Compose | Builds and runs every service |
| TMDB API Read Access Token | Optional | Required for movies, television and TMDB anime |
| IGDB client credentials or RAWG API key | Optional | Required for games |

`compose.yaml` pins `postgres:18-alpine`, `redis:8.10-alpine` and `axllent/mailpit:v1.31.2`. The application image builds from `node:26-alpine`. AniList (anime), MangaDex and MangaUpdates (manga and manhwa) need no key.

## Install

1. Clone the repository and change into it.

   ```bash
   git clone https://github.com/Project-Graphite/graphite-tracker.git
   cd graphite-tracker
   ```

2. Create the environment file.

   ```bash
   cp .env.example .env
   ```

3. Set the keys for the sources to use in `.env`: `TMDB_READ_ACCESS_TOKEN`, and for games `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`, or `RAWG_API_KEY` with `GAME_SOURCE=rawg`. See [Configuration](configuration.md).

4. Start the stack.

   ```bash
   docker compose up -d --build --renew-anon-volumes --remove-orphans
   ```

   The `server` service applies the committed database migrations before it starts.

## Local addresses

| Service | Address |
| :--- | :--- |
| Application | `http://localhost:4004` |
| API | `http://localhost:4002/api/v1` |
| Health | `http://localhost:4002/api/v1/health` |
| Readiness | `http://localhost:4002/api/v1/ready` |
| Mailpit | `http://localhost:4025` |

## Verify the installation

1. Request the readiness endpoint. It returns `{"status":"ready"}` when PostgreSQL and Redis answer.

   ```bash
   curl http://localhost:4002/api/v1/ready
   ```

2. Open `http://localhost:4004/register` and register an account.
3. Open Mailpit at `http://localhost:4025`. The local `compose.yaml` delivers every email there. Open the verification link, then sign in.

> [!IMPORTANT]
> `compose.yaml` falls back to a built-in `AUTH_ACCESS_TOKEN_SECRET` when the variable is unset. This stack is for development only. To run the application for other people, follow [Host it yourself](../README.md#host-it-yourself).

## Appoint the system manager

No page or API call grants the system manager role. Run the command from a shell inside the running `server` container, after the account is registered, verified and active:

```bash
docker compose exec server npm run system-manager:grant --workspace server -- you@example.com
```

Add `--transfer` to hand the role over from the current system manager, who becomes a member. See [Accounts and roles](features/accounts-and-roles.md).

## Update

1. Pull the latest source.

   ```bash
   git pull
   ```

2. Rebuild and restart.

   ```bash
   docker compose up -d --build --renew-anon-volumes --remove-orphans
   ```

Pending migrations apply on every start.

## Uninstall

Stop the stack and remove its containers:

```bash
docker compose down
```

Add `--volumes` to also delete the `postgres-data` and `redis-data` volumes, which removes all stored data.
