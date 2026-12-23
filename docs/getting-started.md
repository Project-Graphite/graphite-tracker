# Getting started

## Requirements

- Docker Desktop or Docker Engine with Compose.
- Optional: a TMDB API Read Access Token for movies, television and TMDB anime. Without it those requests fail with `TMDB is not configured`.
- Optional, for games: IGDB client credentials, or a RAWG API key with `GAME_SOURCE=rawg`.

AniList (anime) and the manga sources need no key.

## Start the stack

```sh
cp .env.example .env
docker compose up -d --build --renew-anon-volumes --remove-orphans
```

The server applies the committed database migrations before it starts.

| What | Address |
| :--- | :--- |
| Application | http://localhost:4004 |
| API | http://localhost:4002/api/v1 |
| Health | http://localhost:4002/api/v1/health |
| Readiness | http://localhost:4002/api/v1/ready |
| Mail (Mailpit) | http://localhost:4025 |

## Create an account

Register on `/register`. Local `compose.yaml` delivers every email to Mailpit, so open the verification link from there, then sign in. This stack is for development only. To run the application for other people, follow [Host it yourself](../README.md#host-it-yourself).

Next: [Configuration](configuration.md).
