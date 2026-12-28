# Backup import

Backup import reads a Mihon or AniYomi backup file, matches its titles to catalogue entries and adds them to the user's library after review.

## Input

| Property | Value |
| :--- | :--- |
| Upload field | `file`, one file per request |
| Applications | Mihon (manga and manhwa) and AniYomi (anime, manga and manhwa) |
| Compressed size limit | 50 MiB |
| Decompressed size limit | 200 MiB |
| Entry limit | 10,000 entries |
| Text limit | 300 characters per text field |
| Parse timeout | 60 seconds |
| Upload rate limit | 10 per hour |

Only entries marked as favourites in the backup are read. A backup that is not a valid Mihon or AniYomi backup is rejected with an error on the import.

## States

| Import state | Meaning |
| :--- | :--- |
| `parsing` | The file is being read. |
| `matching` | Entries are being matched to catalogue titles. |
| `ready` | Matching finished and the import awaits review. |
| `applying` | Accepted entries are being added to the library. |
| `applied` | The import finished. |
| `failed` | The import stopped. The `error` field states why. |

An import that is `parsing` when the server restarts becomes `failed`. An import that is `applying` returns to `ready`. Imports expire and are removed 7 days after creation. A running import cannot be deleted.

## Matching

Each entry becomes a candidate with one of these matches:

| Match | Meaning |
| :--- | :--- |
| `pending` | Not matched yet. |
| `exact` | A single confident match. Accepted by default. |
| `suggested` | Up to three suggested titles. Each needs an explicit `accept` or `skip`. |
| `unmatched` | No match, or the source lookup failed. |
| `duplicate` | Repeats an earlier entry in the same file. |
| `unsupported` | No title, or no enabled connector for the category. |

Candidates are listed 50 per page with `GET /imports/:id/candidates?match=`, where `match` is one of the values above or `conflict`, which lists accepted candidates whose title is already in the library.

## Review and apply

1. `POST /imports` uploads the file.
2. `PATCH /imports/:id/candidates/:candidateId` sets `decision` (`accept` or `skip`) and optionally `choice` (0 to 2) for one candidate.
3. `POST /imports/:id/accept-suggestions` accepts every undecided suggested candidate.
4. `POST /imports/:id/apply` applies the accepted candidates with a `conflictPolicy`.

An import cannot be applied until every suggested candidate is accepted or skipped.

| Conflict policy | Behaviour for a title already in the library |
| :--- | :--- |
| `add_missing` (default) | Existing entries are kept as they are. |
| `keep_greater_progress` | Chapter or episode progress is raised when the imported value is greater. Entries that are `completed` or `dropped` are kept. A `planned` entry that is raised becomes `in_progress`. |

Imported progress maps to chapters for manga and to whole episodes for anime. A source named in the backup that is not MangaDex is kept as a reference on the library entry, and can be removed later.
