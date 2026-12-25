# Data model

The data model is the PostgreSQL schema defined in `app/server/prisma/schema.prisma`, with migrations in `app/server/prisma/migrations/`.

Prisma enumerations store lower-case values in the database (for example `IN_PROGRESS` is stored as `in_progress`). Identifiers are UUIDs. Tables use snake_case names.

## Entities

| Entity (table) | Key fields | Notes |
| :--- | :--- | :--- |
| `User` (`users`) | `email`, `handle`, `displayName`, `passwordHash`, `bio`, `verifiedAt`, `timeZone`, `isActive`, `role`, `showAdultContent`, `blurAdultContent` | `email` and `handle` are unique. `timeZone` defaults to `Etc/UTC`. |
| `ProfilePrivacy` (`profile_privacy`) | `userId`, `isPublic`, `showLibrary`, `showActivity`, `showRatings`, `showReviews`, `showStatistics` | One per user. Every flag defaults to `false`. |
| `NotificationPreference` (`notification_preferences`) | `userId`, `enabled`, `categories`, `cadence`, `lastDigestAt`, `deliveryFailures`, `suspendedAt` | One per user. |
| `VerificationToken` (`verification_tokens`) | `userId`, `purpose`, `email`, `tokenHash`, `expiresAt` | Hashed one-time tokens. |
| `RefreshSession` (`refresh_sessions`) | `userId`, `tokenHash`, `expiresAt`, `revokedAt` | One per signed-in session. |
| `CatalogItem` (`catalog_items`) | `category`, `canonicalTitle`, `alternateTitles`, `synopsis`, `posterPath`, `backdropPath`, `releaseDate`, `metadata` | A title independent of source. |
| `SourceRecord` (`source_records`) | `key`, `displayName`, `categories`, `languages`, `capabilities`, `attribution`, `enabled` | One per connector. `key` is unique. |
| `SourceEntry` (`source_entries`) | `catalogItemId`, `sourceId`, `externalId`, `canonicalUrl`, `language`, `sourceTitle`, `lastRefreshedAt`, `availableChapter`, `availableEpisode`, `releasesCheckedAt`, `releasesAttemptedAt` | A title as one source describes it. Unique on `sourceId` and `externalId`. |
| `ReleaseMarker` (`release_markers`) | `sourceEntryId`, `key`, `kind`, `label`, `platform`, `ordinal`, `occurredAt` | A detected release. Unique on `sourceEntryId` and `key`. |
| `LibraryEntry` (`library_entries`) | `userId`, `catalogItemId`, `state`, `startedAt`, `completedAt`, `notificationsEnabled`, `isPrivate`, `progressSeason`, `progressEpisode`, `progressChapter`, `progressVolume`, `hoursPlayed`, `completionPercentage`, `platforms`, `preferredSourceId` | Unique on `userId` and `catalogItemId`. |
| `LibraryStatusEvent` (`library_status_events`) | `libraryEntryId`, `oldState`, `newState` | State change history. |
| `GlobalSourcePreference` (`global_source_preferences`) | `userId`, `sourceId` | One per user. |
| `CategorySourcePreference` (`category_source_preferences`) | `userId`, `category`, `sourceId` | Unique on `userId` and `category`. |
| `UserSourceSetting` (`user_source_settings`) | `userId`, `sourceId`, `enabled` | Per-user switch for a source. |
| `Review` (`reviews`) | `userId`, `catalogItemId`, `rating`, `title`, `body`, `containsSpoilers`, `visibility`, `hiddenAt` | Unique on `userId` and `catalogItemId`. `visibility` defaults to `private`. |
| `ReviewReport` (`review_reports`) | `reviewId`, `reporterId`, `reason`, `resolution`, `moderatorId`, `resolvedAt` | Unique on `reporterId` and `reviewId`. |
| `ActivityEvent` (`activity_events`) | `userId`, `kind`, `catalogItemId`, `libraryEntryId`, `reviewId`, `state` | Profile activity. |
| `NotificationEvent` (`notification_events`) | `userId`, `releaseMarkerId`, `libraryEntryId`, `state`, `error`, `sentAt` | Email digest queue. Unique on `userId` and `releaseMarkerId`. |
| `InboxNotification` (`inbox_notifications`) | `userId`, `releaseMarkerId`, `libraryEntryId`, `readAt` | In-app notification. Unique on `userId` and `releaseMarkerId`. |
| `ImportBatch` (`import_batches`) | `userId`, `sourceApp`, `fileDigest`, `state`, `conflictPolicy`, `error`, `expiresAt`, `appliedAt` | One uploaded backup. |
| `ImportCandidate` (`import_candidates`) | `batchId`, `position`, `kind`, `title`, `trackerTitles`, `sourceName`, `sourceUrl`, `mangadexId`, `progress`, `state`, `match`, `issue`, `options`, `choice`, `decision`, `outcome`, `catalogItemId` | One backup entry. Unique on `batchId` and `position`. |
| `ImportedSourceReference` (`imported_source_references`) | `libraryEntryId`, `batchId`, `sourceName`, `sourceUrl` | Source named in a backup. |
| `SiteSettings` (`site_settings`) | `id` (always `1`), `adultContentEnabled` | Single row. `adultContentEnabled` defaults to `true`. |
| `SiteSourceDefault` (`site_source_defaults`) | `category`, `sourceId` | Site default source per category. |

Deleting a user removes their sessions, tokens, library entries, reviews, reports they filed, activity, preferences, imports and notifications. Catalogue items and source records are protected from deletion while entries reference them.

## Enumerations

| Enumeration | Values |
| :--- | :--- |
| `MediaCategory` | `movie`, `tv`, `anime`, `manga`, `manhwa`, `game` |
| `LibraryState` | `planned`, `in_progress`, `completed`, `dropped` |
| `UserRole` | `member`, `admin`, `system_manager` |
| `TokenPurpose` | `verify_email`, `change_email`, `reset_password` |
| `ReviewVisibility` | `public`, `private` |
| `ReportReason` | `spam`, `abuse`, `spoilers`, `other` |
| `ReportResolution` | `dismissed`, `hidden` |
| `ActivityKind` | `added`, `state_changed`, `rated`, `reviewed` |
| `DigestCadence` | `daily`, `weekly` |
| `ReleaseKind` | `episode`, `chapter`, `release`, `release_date` |
| `NotificationState` | `queued`, `sent`, `skipped`, `failed` |
| `ImportState` | `parsing`, `matching`, `ready`, `applying`, `applied`, `failed` |
| `ImportConflictPolicy` | `add_missing`, `keep_greater_progress` |
| `ImportMatch` | `pending`, `exact`, `suggested`, `unmatched`, `duplicate`, `unsupported` |
| `ImportDecision` | `accept`, `skip` |

## Migrations

Migrations are committed under `app/server/prisma/migrations/`. The production image and `compose.yaml` run `npm run prisma:migrate:deploy` before the server starts. See [Development](../development.md#database-changes).
