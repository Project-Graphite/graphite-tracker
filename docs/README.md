# Graphite Tracker

Graphite Tracker is a self-hosted tracker for movies, television, anime, manga, manhwa and games, with per-medium progress, backup imports and release alerts.

## Capabilities

- Search and browse six media categories through external metadata sources, with genre, year and sort filters.
- A personal library with `planned`, `in_progress`, `completed` and `dropped` lists and progress per category (episodes, chapters and volumes, or hours and platforms).
- Ratings (1 to 10) and reviews, with public or private visibility and reporting.
- Optional public profiles with per-section privacy.
- Release notifications in an inbox, with optional daily or weekly email digests.
- Import of Mihon and AniYomi backups.
- Three roles: member, administrator and system manager.

## At a glance

| Item | Value |
| :--- | :--- |
| Platform | Docker (Compose for local use, one Node image for production) |
| Stack | NestJS API, React and Vite frontend, PostgreSQL through Prisma, Redis |
| Licence | MIT |
| Status | Version `0.1.0` |
| Live address | https://graphite-tracker.project-graphite.com |
| Source | https://github.com/Project-Graphite/graphite-tracker |

## Documentation

- [Installation](installation.md): requirements, starting the local stack, verifying it and removing it.
- [Configuration](configuration.md): environment variables, metadata sources and their defaults.
- [Features](features/README.md): behaviour and limits of each feature.
  - [Catalogue and sources](features/catalogue.md): search, discovery, link recognition and source selection.
  - [Library](features/library.md): states, progress fields and library lookups.
  - [Reviews and profiles](features/reviews-and-profiles.md): ratings, reviews, reports and profile privacy.
  - [Backup import](features/imports.md): the Mihon and AniYomi import workflow.
  - [Notifications](features/notifications.md): the inbox, email digests and release monitoring.
  - [Accounts and roles](features/accounts-and-roles.md): sign-in, sessions, roles and moderation.
- [Architecture](architecture.md): components, data flow and storage.
- [Reference](reference/README.md): the HTTP API and the data model.
  - [HTTP API](reference/http-api.md): every endpoint under `/api/v1`.
  - [Data model](reference/data-model.md): the Prisma entities and enumerations.
- [Deployment](deployment.md): the production image, port, health checks and migrations.
- [Development](development.md): repository layout, commands and CI checks.
- [Troubleshooting](troubleshooting.md): common issues and how to fix them.
