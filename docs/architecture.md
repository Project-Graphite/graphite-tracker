# Architecture

![Architecture overview](images/architecture.png)

## Processes

The production image runs one Node process that serves the built React app and the REST API under `/api/v1`. PostgreSQL (through Prisma) and Redis are separate services.

## API modules

`auth`, `catalog`, `library`, `reviews`, `imports`, `notifications`, `users` (profiles and settings), `admin`, `sources`, `site`, `mail`, `redis`, `prisma` and `health`, under `app/server/src`.

## Source connectors

Each connector in `app/server/src/sources` describes its categories, languages and capabilities, and implements search, browse, details and, where available, releases. The registry resolves the default connector for a category and caches results in Redis with a fresh and a stale window, serving stale data when a source fails. A shared HTTP service allows only `https` requests to a connector's own domains, retries transient failures, queues requests and opens a circuit breaker after repeated failures.

## Scheduler

A timer in the API process runs every 15 minutes: refresh catalogue entries that are in a library (weekly), check releases for followed titles (every six hours per entry), send due email digests, and remove old digests and inbox rows.

## Data model

Prisma models in `app/server/prisma/schema.prisma` include `User`, `CatalogItem`, `SourceRecord`, `SourceEntry`, `LibraryEntry`, `Review`, `ReleaseMarker`, `InboxNotification`, `NotificationEvent`, `ImportBatch`, `ImportCandidate` and `SiteSettings`. A catalogue item can hold entries from several sources, which is how a library entry keeps working when a reader changes source.

Next: [Roles and moderation](roles.md).
