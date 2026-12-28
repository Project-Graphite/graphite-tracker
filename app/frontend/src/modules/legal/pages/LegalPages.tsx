import MuiLink from '@mui/material/Link';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

const repository = 'https://github.com/Project-Graphite/graphite-tracker';

function LegalPage({ children, title }: { children: ReactNode; title: string }) {
  return (
    <article className="page-enter max-w-3xl">
      <p className="eyebrow">Graphite Tracker</p>
      <h1 className="page-title">{title}</h1>
      <div className="mt-8 grid gap-8 text-muted [&_h2]:m-0 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-ink [&_p]:m-0 [&_section]:grid [&_section]:gap-3">
        {children}
      </div>
    </article>
  );
}

function External({ children, href }: { children: ReactNode; href: string }) {
  return (
    <MuiLink href={href} rel="noreferrer" target="_blank" underline="always">
      {children}
    </MuiLink>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <section>
        <h2>What is stored</h2>
        <p>
          We store your email address, handle, display name, optional bio, time zone and a salted password hash. For each library title, we keep its list, progress, platforms, source preferences and notification settings. We also keep ratings, reviews, reports and a record of library and review activity. Each signed-in device stores a cookie that scripts cannot read. It expires after 30 days. The server keeps only its hash.
        </p>
        <p>
          We email you verification and password reset links. They expire, and the server stores only a hash of each link. We send release emails at most once a day and only if you enable them in <MuiLink component={Link} to="/settings/notifications" underline="always">notification settings</MuiLink>. Each email includes an unsubscribe link that works without signing in. We delete sent release notification records after 90 days.
        </p>
        <p>
          We read your Mihon or AniYomi backup once and discard it. We keep titles, progress, tracker status and source links for seven days for review. Source names and links for imported titles stay in your library.
        </p>
      </section>
      <section>
        <h2>What is public</h2>
        <p>
          Private profiles show only your display name by default. In <MuiLink component={Link} to="/settings" underline="always">settings</MuiLink>, you choose whether to make your profile and each section public. Changes also apply to past activity. Hidden titles never appear in profile sections or counts. Public reviews appear on title pages with your display name and a link to your profile.
        </p>
      </section>
      <section>
        <h2>Other services</h2>
        <p>
          The server searches TMDB, AniList, MangaUpdates, MangaDex, IGDB and RAWG without sending information about you. Your browser loads posters and artwork directly from those services, so they see the image requests. There are no ads, analytics or tracking cookies.
        </p>
      </section>
      <section>
        <h2>Moderation</h2>
        <p>
          To deal with abuse, administrators can see all profiles, sections and reviews, including private ones, plus reports, account names, handles and email addresses. Private profiles and reviews are labelled private. One system manager appointed on the server chooses the administrators.
        </p>
      </section>
      <section>
        <h2>Your control</h2>
        <p>
          You can edit or remove any library entry, rating or review at any time, except that a review
          hidden by a moderator can be edited but not removed. In{' '}
          <MuiLink component={Link} to="/settings/account" underline="always">account settings</MuiLink> you can download
          your account details, library, ratings, reviews, reports and activity as a file, and delete
          your account, which permanently removes your library, ratings, reviews, reports and activity.
        </p>
      </section>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Terms">
      <section>
        <h2>The service</h2>
        <p>
          Graphite Tracker is a free, non-commercial project provided as it is, without warranty.
          Features may change and the service may be unavailable at times.
        </p>
      </section>
      <section>
        <h2>Your account</h2>
        <p>
          Use your own email address, keep your password to yourself, and keep one account per
          person. You are responsible for what is posted from your account.
        </p>
      </section>
      <section>
        <h2>Reviews</h2>
        <p>
          Write in your own words and mark plot spoilers. Do not post harassment, hate, spam, personal information about others or anything illegal. Administrators may hide reviews and deactivate accounts that break these rules.
        </p>
      </section>
      <section>
        <h2>Catalogue data</h2>
        <p>
          Titles, descriptions, artwork and ratings belong to their sources and are shown under their
          terms, listed in the <MuiLink component={Link} to="/credits" underline="always">credits</MuiLink>. Graphite
          Tracker does not host, stream or link to copies of films, shows, comics or games.
        </p>
      </section>
      <section>
        <h2>Source code</h2>
        <p>
          The application is open source under the{' '}
          <External href={`${repository}/blob/main/LICENSE`}>MIT licence</External>.
        </p>
      </section>
    </LegalPage>
  );
}

export function CreditsPage() {
  return (
    <LegalPage title="Credits">
      <section>
        <h2>The Movie Database</h2>
        <a className="w-fit" href="https://www.themoviedb.org/" rel="noreferrer" target="_blank">
          <img alt="The Movie Database (TMDB)" className="h-5" src="/tmdb.svg" />
        </a>
        <p>
          TMDB provides movie and TV data and artwork, plus anime data if selected as a source. This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </section>
      <section>
        <h2>AniList</h2>
        <p>
          Anime data and artwork are provided by{' '}
          <External href="https://anilist.co/">AniList</External>. Graphite Tracker is not
          affiliated with AniList.
        </p>
      </section>
      <section>
        <h2>MangaUpdates</h2>
        <p>
          Manga and manhwa data, covers and chapter updates are provided by{' '}
          <External href="https://www.mangaupdates.com/">MangaUpdates</External>. Graphite Tracker
          is not affiliated with MangaUpdates.
        </p>
      </section>
      <section>
        <h2>MangaDex</h2>
        <p>
          When you choose MangaDex as a source, manga and manhwa data and covers are provided by{' '}
          <External href="https://mangadex.org/">MangaDex</External>. Graphite Tracker is not
          affiliated with MangaDex. It links to MangaDex titles and never hosts chapters or offers a
          reader.
        </p>
      </section>
      <section>
        <h2>IGDB and Twitch</h2>
        <p>
          Game data is provided by <External href="https://www.igdb.com/">IGDB</External>, accessed
          through the Twitch developer API under the Twitch Developer Services Agreement. IGDB and
          Twitch do not endorse Graphite Tracker.
        </p>
      </section>
      <section>
        <h2>RAWG</h2>
        <p>
          When this server uses RAWG for games, game data is provided by{' '}
          <External href="https://rawg.io/">RAWG</External>.
        </p>
      </section>
      <section>
        <h2>Non-commercial use</h2>
        <p>
          Graphite Tracker is free, shows no ads and sells nothing, which keeps it within the
          non-commercial terms of these sources.
        </p>
      </section>
    </LegalPage>
  );
}
