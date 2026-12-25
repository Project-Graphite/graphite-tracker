# Troubleshooting

Troubleshooting lists the failures that Graphite Tracker reports, with their causes and resolutions.

| Symptom | Cause | Resolution |
| :--- | :--- | :--- |
| Movie, television or TMDB anime requests fail with `TMDB is not configured` | `TMDB_READ_ACCESS_TOKEN` is empty. | Set the token in `.env` and restart the `server` service. |
| Game requests fail with `IGDB is not configured` or `RAWG is not configured` | The credentials of the selected games source are missing. | Set `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`, or `RAWG_API_KEY` with `GAME_SOURCE=rawg`. |
| The server stops at start with `GAME_SOURCE must be either igdb or rawg` | `GAME_SOURCE` has another value. | Set it to `igdb` or `rawg`. |
| A category returns `No enabled connector supports this category` | Every connector for the category is disabled by `DISABLED_SOURCES`, is missing its credentials, or the requested `source` does not cover the category. | Remove the key from `DISABLED_SOURCES`, add the credentials, or request a connector listed by `GET /catalog/sources`. |
| `This link is not from a supported source` | The pasted link is not on a domain a connector recognises. | Paste a link from AniList, TMDB, MangaUpdates, MangaDex, IGDB or RAWG. |
| `This title is not available` | The title is adult content and the reader has not allowed it, adult content is off for the site, or the title is filtered. | Allow adult content in settings, if the site allows it. |
| A source answers `... is busy. Try again in a moment.` or `... is temporarily unavailable` | The connector's request queue is full, or its circuit is open after five consecutive failures (30 seconds). | Retry later. Cached results are served while available. |
| Requests return `429` with `Too many requests. Try again later.` | A rate limit was exceeded. | Wait for the window to pass. See [Rate limits](reference/http-api.md#rate-limits). |
| Registration returns `The email could not be sent. Try again later.` | SMTP is unreachable or not configured. | Check `EMAIL_HOST`, `EMAIL_PORT` and the SMTP credentials. Locally, check that `mailpit` is running. |
| Registration returns `Sign-up is closed` or `Sign-up is by invitation. Use the email address that was invited.` | `SIGNUP_MODE` is `closed`, or `invite` without this address in `INVITED_EMAILS`. | Change `SIGNUP_MODE`, or add the address to `INVITED_EMAILS`, and restart the server. |
| Sign-in returns `Verify your email before signing in` | The account has not been verified. | Open the link from the verification email, or request a new one with `POST /auth/resend-verification`. Locally, read it in Mailpit at `http://localhost:4025`. |
| Sign-in returns `This account was deactivated` | An administrator deactivated the account. | Contact an administrator. |
| `refresh`, `logout` or password change returns `Request origin is not trusted` | The request `Origin` is missing from `AUTH_TRUSTED_ORIGINS`. | Add the application origin to `AUTH_TRUSTED_ORIGINS`. |
| The Admin link does not appear after the system manager command | The command ends every session of the account. | Sign out and sign in again. |
| `system-manager:grant` fails with `... is the system manager; add --transfer to hand the role over` | A system manager already exists. | Add `--transfer`. |
| `system-manager:grant` fails with `The account must be verified and active` | The account is unverified or deactivated. | Verify the account first. |
| `GET /ready` returns `503` | PostgreSQL (`Database is unavailable`) or Redis (`Redis is unavailable`) does not answer. | Check `DATABASE_URL`, `REDIS_URL` and that both services are running. |
| No release email arrives | `EMAIL_HOST` is unset, email notifications are off or suspended after repeated refusals, the entry does not follow releases, or the digest hour (08:00 in the reader's time zone) has not passed. | Check the conditions in [Notifications](features/notifications.md). Re-enable email notifications to clear a suspension. |
| An import fails with `The server restarted while reading this backup. Upload it again.` | The server restarted during parsing. | Upload the backup again. |
| An import is rejected as too large or not a backup | The file exceeds 50 MiB, is not gzipped, or is not a Mihon or AniYomi backup. | Upload an unmodified Mihon or AniYomi backup under the limits in [Backup import](features/imports.md). |
| A review is refused with `Mark this title as completed or dropped before rating or reviewing it` | A first rating or review needs the title to be `completed` or `dropped` in the library. | Change the library state, then save the review. |
