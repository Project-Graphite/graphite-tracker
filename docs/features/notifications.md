# Notifications

Notifications alert users to new releases (episodes, chapters and release dates) for titles in their library, via an in-app inbox and optional email digests.

## Following a title

A library entry produces notifications when all of these hold:

- `notificationsEnabled` is `true` on the entry.
- The entry state is `planned` or `in_progress`.
- The user's account is active.
- The entry's effective source provides release updates (the `RELEASES` capability). For games, the release platform must be one of the entry's `platforms`.

Inbox notifications need only these conditions. Email additionally requires the user's notification preference to be enabled and not suspended, and the title's category to be among the preference categories.

## Release monitoring

The scheduler checks each followed source entry at most every six hours. A run processes entries in batches of 100 and stops after 10 minutes. New release signals are stored as release markers.

The first check of an entry, and any check more than 7 days after the previous one, records markers as a baseline without notifying anyone.

## Inbox

| Endpoint | Behaviour |
| :--- | :--- |
| `GET /me/inbox` | Lists notifications, 20 per page. |
| `GET /me/inbox/summary` | Returns the unread summary, optionally for items newer than `since`. |
| `POST /me/inbox/read` | Marks every notification read. |
| `PATCH /me/inbox/:id` | Sets one notification read or unread (`read`). |

Read notifications are removed after 90 days and unread notifications after 180 days.

## Email digests

| Preference | Values | Default |
| :--- | :--- | :--- |
| `enabled` | boolean | `false` |
| `categories` | any of the six categories | All six |
| `cadence` | `daily`, `weekly` | `daily` |

Preferences are read and changed with `GET` and `PATCH /me/notification-preferences`.

Digests are sent from 08:00 in the user's `timeZone` when `EMAIL_HOST` is configured, at most once per local day (Mondays for `weekly`). Each digest includes `List-Unsubscribe` headers and links to stop emails for one title, one category or all releases. Unsubscribe tokens stay valid for 180 days and are applied via `POST /notifications/unsubscribe?token=`.

Sent or skipped events are removed after 90 days. A digest marked sent over an hour ago without updating the user's `lastDigestAt` is re-queued.

## Delivery failures

A refused delivery increments the user's failure count. After three permanent delivery failures, the user's email notifications are suspended until re-enabled. Administrators can view failed deliveries at `GET /admin/notifications`.
