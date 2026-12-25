# Development

## Repository layout

| Path | Purpose |
| :--- | :--- |
| `app/frontend/` | React browser application |
| `app/server/` | NestJS API, Prisma schema and migrations |
| `app/Dockerfile` | Development and production image targets |
| `compose.yaml` | Local development: hot-reload services, ports and Mailpit |
| `compose.prod.yaml` | Production stack for hosting a copy, described in the [README](../README.md#host-it-yourself) |

## Checks

Run from `app/`:

```sh
npm ci
npm run lint
npm test
npm run build
```

`npm test` runs the server and frontend tests.

## Database

Change `app/server/prisma/schema.prisma` and commit a migration. Every start applies pending migrations, so review them before merging to `main`.

## Continuous integration and deployment

GitHub Actions run lint, tests, application builds and secret scanning. A push to `main` publishes the app image tagged `sha-<short commit>` and `latest`, then records that tag in the platform repository, which deploys it.

See [Getting started](getting-started.md) to run the stack and [Configuration](configuration.md) for settings.
