# Deployment

Deployment of Graphite Tracker is a single Node image that serves the built React app and the REST API, connected to PostgreSQL and Redis.

## Image

`app/Dockerfile` is a multi-stage build on `node:26-alpine`. The `server` target is the production image.

| Property | Value |
| :--- | :--- |
| Target | `server` (`docker build --target server app`) |
| Contents | Production dependencies, the compiled server (`server/dist`), the built frontend (`frontend/dist`) and the Prisma schema and migrations |
| User | `node` |
| `NODE_ENV` | `production` |
| Exposed port | `3000` (overridable with `PORT`) |
| Command | `npm run prisma:migrate:deploy`, then `node server/dist/main.js` |

The `development` target is used by `compose.yaml` and contains the full source tree with hot reload.

`compose.prod.yaml` builds the `server` target and runs it with PostgreSQL and Redis. [Host it yourself](../README.md#host-it-yourself) has the steps.

## Runtime requirements

| Dependency | Requirement |
| :--- | :--- |
| PostgreSQL | Reachable through `DATABASE_URL`. Migrations apply on every start. |
| Redis | Reachable through `REDIS_URL`. |
| SMTP | Optional. Configure `EMAIL_HOST`, `DEFAULT_FROM_EMAIL` and `APP_URL` for verification, reset and digest emails. |
| Secrets | `AUTH_ACCESS_TOKEN_SECRET` and the source credentials, supplied through the environment. |

Production values for `AUTH_TRUSTED_ORIGINS` and `APP_URL` are the public origin of the application. See [Configuration](configuration.md).

## Behaviour behind a proxy

The server trusts one proxy hop (`trust proxy` set to `1`), so the client address used for rate limits comes from the forwarded header. It sends `Strict-Transport-Security` on secure requests, and `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` on every response. Built assets under `/assets` are served with a one-year immutable cache. Requests outside `/api` that match no file return `index.html`.

## Health checks

| Endpoint | Success | Failure |
| :--- | :--- | :--- |
| `/api/v1/health` | `200`, `{"status":"ok"}` | None. Reports that the process answers. |
| `/api/v1/ready` | `200`, `{"status":"ready"}` | `503` with `Database is unavailable` or `Redis is unavailable`. |

The image defines no `HEALTHCHECK` instruction. Orchestrators call these endpoints.

## Storage

| Data | Location |
| :--- | :--- |
| Application data | PostgreSQL |
| Cache and rate limits | Redis (`compose.yaml` persists it in the `redis-data` volume) |
| Uploaded backups | `graphite-tracker-imports` in the temporary directory of the container, cleared at start |

## Release pipeline

On a push to `main`, GitHub Actions run the repository checks and build the image. The image is published with the tags `sha-<short commit>` and `latest`, and the tag is then recorded in the platform repository, which deploys it. Pull requests run the checks, build the `server` target, scan for secrets and validate pull request conventions.

## Scheduled work

The API process runs the scheduler (catalogue refresh, release checks, email digests and clean-up) every 15 minutes. Running more than one server process runs the scheduler in each of them.
