# HTTP API

The HTTP API is the REST interface of the Graphite Tracker server, served under the prefix `/api/v1`.

## Conventions

| Item | Behaviour |
| :--- | :--- |
| Format | JSON request and response bodies. Backup upload uses `multipart/form-data`. |
| Validation | Unknown body or query properties are rejected. Values are converted to the declared types. |
| Pagination | Lists accept `page` and return `page`, `totalPages`, `totalResults` and `results`. |
| Identifiers | Path identifiers named `:id` are UUIDs. |

Authentication values in the tables below:

| Value | Meaning |
| :--- | :--- |
| None | No authentication. |
| Optional | A bearer access token changes the result (adult content setting, private data) but is not required. |
| Bearer | `Authorization: Bearer <access token>` required. |
| Admin | Bearer token of an administrator or the system manager. |
| System manager | Bearer token of the system manager. |

## Health

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | None | Returns `{"status":"ok"}`. |
| `GET` | `/ready` | None | Returns `{"status":"ready"}`, or `503` when PostgreSQL or Redis is unavailable. |

## Site

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/site` | None | Site settings: `adultContentEnabled` and `defaultSources`. |

## Authentication

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/auth/sign-up` | None | Who may register now: `mode` is `open`, `invite` or `closed`. |
| `POST` | `/auth/register` | None | Creates an account and sends a verification email. |
| `POST` | `/auth/verify-email` | None | Verifies an email address from a token. |
| `POST` | `/auth/resend-verification` | None | Sends a new verification email. Returns `204`. |
| `POST` | `/auth/forgot-password` | None | Sends a password reset email. Returns `204`. |
| `POST` | `/auth/reset-password` | None | Sets a new password from a reset token. Returns `204`. |
| `POST` | `/auth/login` | None | Returns an access token and sets the refresh cookie. |
| `POST` | `/auth/password` | Bearer | Changes the password and issues a new session. Requires a trusted `Origin`. |
| `POST` | `/auth/refresh` | Refresh cookie | Returns a new access token. Requires a trusted `Origin`. |
| `POST` | `/auth/logout` | Refresh cookie | Ends the session and clears the cookie. Requires a trusted `Origin`. |

## Catalogue

`:category` is one of `movie`, `tv`, `anime`, `manga`, `manhwa` and `game`.

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/catalog/sources` | Optional | Lists connectors (`key`, `displayName`, `enabled`). Query: `category`. |
| `GET` | `/catalog/recognize` | Optional | Resolves a source link to a title. Query: `url`. |
| `GET` | `/catalog/:category/search` | Optional | Searches titles. Query: `query`, `page`, `genre`, `year`, `status`, `sort`, `source`. |
| `GET` | `/catalog/:category/recent` | Optional | Recent titles. Query: `page`, `genre`, `year`, `status`, `sort`, `source`. |
| `GET` | `/catalog/:category/popular` | Optional | Popular titles. Same query as `recent`. |
| `GET` | `/catalog/:category/genres` | Optional | Genres of the selected connector. Query: `source`. |
| `GET` | `/catalog/:category/:externalId` | Optional | Title details. Query: `source`. |

## Library

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/library` | Bearer | Lists entries. Query: `category`, `state`, `query`, `sort`, `page`. |
| `GET` | `/library/lookup` | Bearer | Finds entries by `refs` (`source:externalId`, comma-separated, up to 100). |
| `POST` | `/library` | Bearer | Adds a title: `externalId`, `category`, `source`, `state`, `isPrivate`. |
| `PATCH` | `/library/:id` | Bearer | Updates state, progress, platforms, `notificationsEnabled`, `isPrivate` and `preferredSource`. |
| `DELETE` | `/library/:id` | Bearer | Removes an entry. Returns `204`. |
| `DELETE` | `/library/:id/imported-sources/:referenceId` | Bearer | Removes an imported source reference. Returns `204`. |

## Reviews

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/reviews` | Optional | Lists public reviews of a title. Query: `source`, `externalId`, `page`. |
| `GET` | `/items/:itemId/review` | Bearer | Reads the caller's review of a catalogue item. |
| `PUT` | `/items/:itemId/review` | Bearer | Creates or replaces the caller's review. |
| `DELETE` | `/items/:itemId/review` | Bearer | Deletes the caller's review. |
| `POST` | `/reviews/:id/reports` | Bearer | Reports a review with a `reason`. |

## Account and profiles

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/me` | Bearer | The caller's account. |
| `PATCH` | `/me` | Bearer | Updates `displayName`, `bio`, `timeZone`, `showAdultContent`, `blurAdultContent`. |
| `DELETE` | `/me` | Bearer | Deletes the account after password confirmation. Returns `204`. |
| `PATCH` | `/me/privacy` | Bearer | Updates profile privacy settings. |
| `POST` | `/me/email` | Bearer | Starts an email change. Returns `204`. |
| `GET` | `/me/export` | Bearer | Exports the account's data. |
| `GET` | `/users/:handle` | Optional | Profile summary. |
| `GET` | `/users/:handle/activity` | Optional | Activity list. |
| `GET` | `/users/:handle/library` | Optional | Library list. Query: `category`, `state`, `page`. |
| `GET` | `/users/:handle/ratings` | Optional | Ratings list. |
| `GET` | `/users/:handle/reviews` | Optional | Reviews list. |

## Sources

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/sources` | Bearer | The caller's source settings and preferences. |
| `PATCH` | `/sources/:key` | Bearer | Enables or disables a source (`enabled`). |
| `PUT` | `/sources/preferences/global` | Bearer | Sets the global preferred source (`source`). |
| `DELETE` | `/sources/preferences/global` | Bearer | Clears the global preferred source. |
| `PUT` | `/sources/preferences/category/:category` | Bearer | Sets the preferred source for a category. |
| `DELETE` | `/sources/preferences/category/:category` | Bearer | Clears the preferred source for a category. |

## Notifications

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/me/inbox` | Bearer | Lists inbox notifications. Query: `page`. |
| `GET` | `/me/inbox/summary` | Bearer | Unread summary. Query: `since`. |
| `POST` | `/me/inbox/read` | Bearer | Marks all read. Returns `204`. |
| `PATCH` | `/me/inbox/:id` | Bearer | Sets one notification read or unread (`read`). Returns `204`. |
| `GET` | `/me/notification-preferences` | Bearer | Reads email digest preferences. |
| `PATCH` | `/me/notification-preferences` | Bearer | Updates `enabled`, `categories` and `cadence`. |
| `POST` | `/notifications/unsubscribe` | Unsubscribe token | Applies an unsubscribe token. Query: `token`. |

## Imports

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/imports` | Bearer | Lists the caller's last 20 imports. |
| `POST` | `/imports` | Bearer | Uploads a backup (`file`). |
| `GET` | `/imports/:id` | Bearer | Import detail. |
| `GET` | `/imports/:id/candidates` | Bearer | Lists candidates. Query: `match`, `page`. |
| `PATCH` | `/imports/:id/candidates/:candidateId` | Bearer | Sets `decision` and `choice`. |
| `POST` | `/imports/:id/accept-suggestions` | Bearer | Accepts every undecided suggestion. |
| `POST` | `/imports/:id/apply` | Bearer | Applies the import with a `conflictPolicy`. |
| `DELETE` | `/imports/:id` | Bearer | Deletes an import that is not running. |

## Administration

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/reports` | Admin | Lists reports. Query: `status` (`open`, `resolved`), `page`. |
| `PATCH` | `/admin/reports/:id` | Admin | Resolves a report: `resolution` (`dismissed`, `hidden`). |
| `GET` | `/admin/reviews` | Admin | Lists reviews. Query: `status` (`public`, `private`, `hidden`), `page`. |
| `PATCH` | `/admin/reviews/:id` | Admin | Hides or unhides a review (`hidden`). |
| `GET` | `/admin/notifications` | Admin | Lists failed release emails. Query: `page`. |
| `GET` | `/admin/users` | Admin | Lists users. Query: `query`, `page`. |
| `PATCH` | `/admin/users/:id` | Admin | Deactivates or reactivates a member (`active`). |
| `PATCH` | `/admin/users/:id/role` | System manager | Sets `role` to `admin` or `member`, with the caller's `password`. |
| `PATCH` | `/admin/site` | System manager | Sets `adultContentEnabled`, with the caller's `password`. |
| `PUT` | `/admin/site/sources/:category` | System manager | Sets the default source (`source`) for a category. |

## Rate limits

Rate limits are counted per user for authenticated routes and per client address otherwise. An exceeded limit returns `429` with `Too many requests. Try again later.`

| Bucket | Routes | Limit |
| :--- | :--- | :--- |
| `register` | `POST /auth/register` | 5 per hour |
| `verify-email` | `POST /auth/verify-email` | 20 per hour |
| `resend-verification` | `POST /auth/resend-verification` | 5 per hour |
| `forgot-password` | `POST /auth/forgot-password` | 5 per hour |
| `reset-password` | `POST /auth/reset-password` | 10 per hour |
| `login` | `POST /auth/login` | 10 per 15 minutes |
| `change-password` | `POST /auth/password` | 10 per hour |
| `refresh` | `POST /auth/refresh` | 60 per 15 minutes |
| `catalog` | Recognise, search, recent, popular and details | 120 per minute |
| `imports` | `POST /imports` | 10 per hour |
| `reviews` | `PUT /items/:itemId/review` | 30 per hour |
| `reports` | `POST /reviews/:id/reports` | 20 per hour |
| `delete-account` | `DELETE /me` | 5 per hour |
| `change-email` | `POST /me/email` | 5 per hour |
| `export` | `GET /me/export` | 10 per hour |
| `unsubscribe` | `POST /notifications/unsubscribe` | 30 per hour |
| `change-role` | `PATCH /admin/users/:id/role` | 10 per hour |
| `site-settings` | `PATCH /admin/site` | 10 per hour |
