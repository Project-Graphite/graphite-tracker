# Development

Development of Graphite Tracker uses an npm workspace in `app/` with a NestJS server and a React frontend, run locally through Docker Compose.

## Repository layout

| Path | Purpose |
| :--- | :--- |
| `app/frontend/` | React browser application (`src/modules` holds one folder per feature area) |
| `app/server/` | NestJS API, Prisma schema and migrations |
| `app/server/src/` | API modules (`auth`, `catalog`, `library`, `reviews`, `imports`, `notifications`, `users`, `admin`, `sources`, `site`, `mail`, `redis`, `prisma`, `health`) |
| `app/server/prisma/` | `schema.prisma` and `migrations/` |
| `app/server/test/` | Vitest specs and fixtures |
| `app/Dockerfile` | `development` and `server` (production) image targets |
| `compose.yaml` | Local stack: server, frontend, Mailpit, PostgreSQL and Redis |
| `compose.prod.yaml` | Production stack for hosting a copy, described in the [README](../README.md#host-it-yourself) |
| `.github/workflows/` | `pr.yml` and `main.yml` |
| `docs/` | This documentation |

## Local stack

The `server` and `frontend` services mount `./app` and reload on change. See [Installation](installation.md) for the start command and addresses.

## Commands

Run from `app/`.

| Command | Description |
| :--- | :--- |
| `npm ci` | Installs the workspace dependencies. |
| `npm run lint` | Runs `oxlint` over `server/src`, `server/test` and `frontend/src`. |
| `npm test` | Runs the server tests with Vitest (`vitest run`, specs in `server/test`). |
| `npm run build` | Builds the frontend (`tsc -b && vite build`), then the server (`nest build`). |
| `npm run dev` | Starts the server in watch mode. |
| `npm run prisma:generate` | Generates the Prisma client. |
| `npm run prisma:migrate:dev` | Creates and applies a development migration. |
| `npm run prisma:migrate:deploy` | Applies committed migrations. |
| `npm run system-manager:grant --workspace server -- <email> [--transfer]` | Grants the system manager role. Runs the compiled command in `server/dist`. |

## Database changes

Change `app/server/prisma/schema.prisma` and commit the migration that `npm run prisma:migrate:dev` generates. Every start applies pending migrations, so review them before merging to `main`.

## Tests

Specs live in `app/server/test` and cover the server modules: authentication, connectors, library, reviews, imports, notifications, administration and rate limiting. The frontend has no test runner.

## Continuous integration

| Workflow | Trigger | Jobs |
| :--- | :--- | :--- |
| `pr.yml` | Pull request | Service detection, checks, a build of the `server` image target, secret scanning (`gitleaks`) and pull request conventions |
| `main.yml` | Push to `main` | Service detection, checks, image build and push, deploy and secret scanning |

The checks, image and deploy jobs call reusable workflows from the `project-graphite/actions` repository.
