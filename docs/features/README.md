# Features

Graphite Tracker features are the user-facing capabilities of the application, each backed by a module of the NestJS API.

- [Catalogue and sources](catalogue.md): search, discovery, link recognition and source selection.
- [Library](library.md): states, progress fields and library lookups.
- [Reviews and profiles](reviews-and-profiles.md): ratings, reviews, reports and profile privacy.
- [Backup import](imports.md): the Mihon and AniYomi import workflow.
- [Notifications](notifications.md): the inbox, email digests and release monitoring.
- [Accounts and roles](accounts-and-roles.md): sign-in, sessions, roles and moderation.

## Media categories

| Category | Progress fields |
| :--- | :--- |
| `movie` | State only |
| `tv` | Season and episode |
| `anime` | Episode |
| `manga`, `manhwa` | Chapter and volume |
| `game` | Hours played, completion percentage and platforms |

The progress units a title supports come from the source's response (`capabilities.progressUnits`). The API accepts every progress field on any entry.
