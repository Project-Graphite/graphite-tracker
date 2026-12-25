# Reviews and profiles

Reviews and profiles cover a reader's ratings, written reviews and public presence.

## Ratings and reviews

A review holds an optional rating, an optional title and an optional body for one catalogue item. A user has at most one review per item.

| Field | Limits |
| :--- | :--- |
| `rating` | Integer from 1 to 10 |
| `title` | At most 200 characters. Requires a body. |
| `body` | At most 10,000 characters |
| `containsSpoilers` | Boolean, default `false` |
| `visibility` | `public` or `private` |

A review needs a rating or a body. A first rating or review requires the title to be in the reader's library as `completed` or `dropped`; the API returns `403` otherwise. Reviews are saved with `PUT /items/:itemId/review`, read with `GET /items/:itemId/review` and deleted with `DELETE /items/:itemId/review`, where `:itemId` is the catalogue item ID.

`GET /reviews?source=&externalId=` lists the public reviews of a title, 10 per page, together with the average rating and rating count. Hidden reviews and reviews of deactivated users are excluded from the average.

## Reports and moderation

Readers report a review with `POST /reviews/:id/reports` and a `reason` of `spam`, `abuse`, `spoilers` or `other`. A reader can file one report per review.

Administrators resolve a report as `dismissed` or `hidden`, and can hide or unhide a review directly. A hidden review stays visible to its author, who can edit it but not delete it. See [Accounts and roles](accounts-and-roles.md).

## Profiles

A profile is public at `/users/:handle` only when the user sets `isPublic`. Each section has its own switch, all off by default.

| Setting | Controls |
| :--- | :--- |
| `isPublic` | Whether the profile is visible to other viewers |
| `showLibrary` | The library list, excluding private entries |
| `showActivity` | The activity list (added, state changed, rated, reviewed) |
| `showRatings` | The ratings list |
| `showReviews` | The reviews list |
| `showStatistics` | Library statistics |

Profile lists return 20 items per page. A request for a section the owner has not shared returns `404` with `This part of the profile is private`. Administrators can see private profiles and sections.

Reading and changing the signed-in user's own profile uses `GET /me`, `PATCH /me` (`displayName` 1 to 80 characters, `bio` up to 500 characters, `timeZone`, `showAdultContent`, `blurAdultContent`) and `PATCH /me/privacy`. `GET /me/export` returns the account's data as JSON, and `DELETE /me` deletes the account after password confirmation.
