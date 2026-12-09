# Catalogue and sources

The catalogue is the search and discovery layer that reads titles from external metadata sources through connectors.

## Search and discovery

| Operation | Endpoint | Behaviour |
| :--- | :--- | :--- |
| Search | `GET /catalog/:category/search` | `query` of 2 to 100 characters, with `page`, `genre`, `year`, `status`, `sort` and `source` filters. |
| Recent | `GET /catalog/:category/recent` | Browse page of recent titles. |
| Popular | `GET /catalog/:category/popular` | Browse page of popular titles. |
| Genres | `GET /catalog/:category/genres` | Genre list of the selected connector. Empty when the connector provides none. |
| Details | `GET /catalog/:category/:externalId` | Full title record: rating, credits, cast, trailers and deep links where the source provides them. |

Valid `sort` values are `popularity.desc`, `vote_average.desc`, `primary_release_date.desc`, `first_air_date.desc`, `relevance`, `followedCount` and `latestUploadedChapter`. `page` ranges from 1 to 500 and `year` from 1800 to 2200.

Search and browse responses carry a `stale` flag. It is `true` when the response came from the stale cache window because the source failed.

## Link recognition

`GET /catalog/recognize?url=` accepts a full link. The first enabled connector that recognises the URL returns the category and external ID of the title. Each connector recognises links on its own domain: AniList, TMDB, MangaUpdates, MangaDex, IGDB and RAWG. A link no connector recognises returns `404` with `This link is not from a supported source`.

## Connectors

| Key | Categories | Capabilities |
| :--- | :--- | :--- |
| `anilist` | `anime` | `SEARCH`, `DETAILS`, `RELEASES`, `EPISODES`, `DEEP_LINK` |
| `tmdb` | `movie`, `tv`, `anime` | `SEARCH`, `DETAILS`, `RELEASES`, `EPISODES`, `DEEP_LINK` |
| `mangaupdates` | `manga`, `manhwa` | `SEARCH`, `DETAILS`, `RELEASES`, `CHAPTERS`, `DEEP_LINK` |
| `mangadex` | `manga`, `manhwa` | `SEARCH`, `DETAILS`, `RELEASES`, `CHAPTERS`, `DEEP_LINK` |
| `igdb` | `game` | `SEARCH`, `DETAILS`, `RELEASES`, `PLATFORMS`, `DEEP_LINK` |
| `rawg` | `game` | `SEARCH`, `DETAILS`, `RELEASES`, `PLATFORMS`, `DEEP_LINK` |

`GET /catalog/sources` lists the connectors, optionally filtered by `category`, with `key`, `displayName` and `enabled`. Enablement depends on [configuration](../configuration.md).

## Source selection

A request uses the connector in this order of precedence:

1. The `source` query parameter, when present.
2. The site default for the category, set by the system manager through `PUT /admin/site/sources/:category`.
3. The first enabled connector for the category in the order AniList, TMDB, MangaUpdates, MangaDex, IGDB, RAWG.

A request for a disabled connector, or one that does not cover the category, returns `404` with `No enabled connector supports this category`.

For library entries, each reader can disable a source, set a global preferred source and set a preferred source per category (`/sources` endpoints). An entry resolves its source from, in order: the entry's own preferred source, the category preference, the global preference, then the first enabled source the title has. A catalogue item holds entries from several sources, so an entry keeps working when the reader changes source.

## Caching and resilience

Connector responses are cached in Redis with a fresh window and a stale window.

| Request | Fresh | Stale |
| :--- | :--- | :--- |
| Search | 6 hours | 24 hours |
| Browse, recent | 5 minutes | 24 hours |
| Browse, popular | 15 minutes | 24 hours |
| Details | 1 hour | 7 days |
| Genres | 24 hours | 7 days |

When a source fails, the stale entry is served. Outbound requests go through a shared HTTP service that allows only `https` requests to a connector's own domains, retries transient failures (up to three attempts on `429`, `500`, `502`, `503` and `504`), queues requests, limits each response to 5 MiB, times out after 8 seconds and opens a circuit for 30 seconds after five consecutive failures.

## Adult content

Adult titles are hidden by default. Hiding applies to search, browse and details results. A reader can allow adult content in settings, and the system manager can turn it off for the whole site, which overrides every reader. Details of an adult title for a viewer who has not allowed it return `404` with `This title is not available`. Titles that the application classifies as LGBTQ content are filtered out of search and browse results and returned as not available by the details endpoint, for every viewer.
