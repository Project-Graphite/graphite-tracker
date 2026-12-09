# Library

The library is a reader's personal list of tracked titles, each with a state, progress and per-entry settings.

## Entries

A library entry links one user to one catalogue item. A user has at most one entry per catalogue item. Creating an entry requests `POST /library` with the title's `externalId`, `category` and `source`, plus an optional `state` (default `planned`) and `isPrivate` (default `false`). The server loads the title's details from the connector and stores the catalogue item before creating the entry.

| State | Meaning |
| :--- | :--- |
| `planned` | Intended to start |
| `in_progress` | Started |
| `completed` | Finished |
| `dropped` | Abandoned |

State changes are recorded as status events and feed the profile activity list. An entry stores `startedAt` and `completedAt` timestamps.

## Entry fields

| Field | Type | Limits |
| :--- | :--- | :--- |
| `state` | enumeration | One of the four states |
| `progressSeason` | integer or null | 0 to 1,000,000 |
| `progressEpisode` | integer or null | 0 to 1,000,000 |
| `progressChapter` | decimal or null | 0 to 99,999,999.99, two decimals |
| `progressVolume` | decimal or null | 0 to 99,999,999.99, two decimals |
| `hoursPlayed` | decimal or null | 0 to 99,999,999.99, two decimals |
| `completionPercentage` | integer or null | 0 to 100 |
| `platforms` | array of strings | At most 50 items of 1 to 80 characters |
| `notificationsEnabled` | boolean | Follows release updates for the entry. See [Notifications](notifications.md). |
| `isPrivate` | boolean | Hides the entry from other viewers. Administrators can still see it. |
| `preferredSource` | source key or null | 2 to 30 characters. Overrides the reader's source preferences for this entry. |

Entries are updated with `PATCH /library/:id` and removed with `DELETE /library/:id`.

## Listing and lookup

`GET /library` returns 24 entries per page. Filters: `category`, `state`, `query` (1 to 100 characters) and `page` (1 to 10,000). `sort` is `updated` (default), `title` or `release`.

`GET /library/lookup?refs=` takes up to 100 comma-separated `source:externalId` references and returns the reader's entries for those titles. References without both parts are ignored.

## Imported source references

Entries created by a [backup import](imports.md) can hold references to the source a title was read from in the backup. `DELETE /library/:id/imported-sources/:referenceId` removes one.
