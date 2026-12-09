import Alert from '@mui/material/Alert';
import MuiLink from '@mui/material/Link';
import MuiTextField from '@mui/material/TextField';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import {
  Button,
  EmptyState,
  errorMessage,
  LinesSkeleton,
  ListSkeleton,
  Pagination,
  Select,
  Tabs,
  Toggle,
} from '@project-graphite/ui';
import type { Page } from '../../../shared/api';
import { useAuth, type UserRole } from '../../../shared/auth';
import { catalogCategories, categoryLabels, type CatalogCategory } from '../../catalog/catalog';
import { PasswordDialog } from '../components/PasswordDialog';
import { itemHref, reportReasons, type ItemSummary } from '../../reviews/reviews';
import { useSiteSettings, type SiteSettings } from '../../../shared/site';
import type { SourceSettings } from '../../sources/sources';
import { useResource, type Resource } from '../../../shared/useResource';

interface ModeratedReview {
  id: string;
  author: { handle: string; displayName: string };
  rating: number | null;
  title: string | null;
  body: string | null;
  containsSpoilers: boolean;
  visibility: 'public' | 'private';
  hidden: boolean;
  openReports: number;
  updatedAt: string;
  item: ItemSummary;
}

interface Report {
  id: string;
  reason: keyof typeof reportReasons;
  createdAt: string;
  resolution: 'dismissed' | 'hidden' | null;
  resolvedAt: string | null;
  reporter: { handle: string; displayName: string };
  moderator: string | null;
  review: ModeratedReview;
}

interface Account {
  id: string;
  email: string;
  handle: string;
  displayName: string;
  verifiedAt: string | null;
  isActive: boolean;
  role: UserRole;
  createdAt: string;
}

const roleLabels: Record<UserRole, string | null> = {
  member: null,
  admin: 'administrator',
  system_manager: 'system manager',
};

interface FailedNotification {
  id: string;
  user: { handle: string; displayName: string };
  release: string;
  error: string | null;
  createdAt: string;
  item: ItemSummary;
}

const tabs = {
  reports: 'Reports',
  reviews: 'Reviews',
  users: 'Users',
  notifications: 'Notifications',
  site: 'Site',
} as const;
type Tab = keyof typeof tabs;

function ReviewBlock({ review }: { review: ModeratedReview }) {
  const href = itemHref(review.item);
  return (
    <div className="grid gap-2">
      <p className="mono-sm m-0 text-faint">
        <MuiLink component={Link} to={`/users/${review.author.handle}`} underline="always">
          {review.author.displayName}
        </MuiLink>{' '}
        on {href ? <MuiLink component={Link} to={href} underline="always">{review.item.title}</MuiLink> : review.item.title}
        {review.rating !== null && ` · ${review.rating}/10`}
        {review.visibility === 'private' && ' · private'}
        {review.containsSpoilers && ' · marked as spoilers'}
        {review.hidden && ' · hidden'}
      </p>
      {review.title && <h3 className="m-0 text-base font-medium">{review.title}</h3>}
      <p className="m-0 max-w-3xl whitespace-pre-line text-sm text-muted">{review.body}</p>
    </div>
  );
}

function RoleDialog({
  account,
  onClose,
  onSaved,
}: {
  account: Account;
  onClose: () => void;
  onSaved: () => void;
}) {
  const auth = useAuth();
  const appointing = account.role === 'member';

  return (
    <PasswordDialog
      confirmLabel={appointing ? 'Make administrator' : 'Remove administrator'}
      eyebrow="Administrators"
      onClose={onClose}
      onConfirm={async (password) => {
        await auth.request(`/admin/users/${account.id}/role`, {
          method: 'PATCH',
          body: JSON.stringify({ role: appointing ? 'admin' : 'member', password }),
        });
        onSaved();
      }}
      title={
        appointing
          ? `Make ${account.displayName} an administrator?`
          : `Remove ${account.displayName} as administrator?`
      }
    >
      <p className="m-0">
        {appointing
          ? 'Administrators handle reports, hide and restore reviews, deactivate members and see private profiles and reviews.'
          : 'They keep their account, library and reviews, and lose access to the admin page straight away.'}
      </p>
    </PasswordDialog>
  );
}

function SitePanel() {
  const auth = useAuth();
  const site = useSiteSettings();
  const sources = useResource<SourceSettings>('/sources', true);
  const [confirming, setConfirming] = useState<boolean>();
  const [sourceError, setSourceError] = useState('');

  if (site.error) return <Alert severity="error">{site.error}</Alert>;
  if (!site.data) return <LinesSkeleton className="max-w-3xl" label="Loading site settings" lines={2} />;
  const { defaultSources } = site.data;
  const available = sources.data?.sources.filter((source) => source.available) ?? [];

  async function chooseDefault(category: CatalogCategory, source: string) {
    setSourceError('');
    try {
      const next = await auth.request<SiteSettings>(`/admin/site/sources/${category}`, {
        method: 'PUT',
        body: JSON.stringify({ source }),
      });
      site.mutate(() => next);
    } catch (reason) {
      setSourceError(errorMessage(reason, 'Could not change the default source'));
    }
  }

  return (
    <div className="fade-in grid max-w-3xl gap-3">
      <Toggle
        checked={site.data.adultContentEnabled}
        description="When this is off, adult titles stay out of search, discovery, imports and title pages for every reader, whatever their own setting says, and the reader setting is hidden."
        label="Allow adult content"
        onChange={setConfirming}
      />
      {confirming !== undefined && (
        <PasswordDialog
          confirmLabel={confirming ? 'Allow adult content' : 'Turn adult content off'}
          eyebrow="Site"
          onClose={() => setConfirming(undefined)}
          onConfirm={async (password) => {
            const next = await auth.request<SiteSettings>('/admin/site', {
              method: 'PATCH',
              body: JSON.stringify({ adultContentEnabled: confirming, password }),
            });
            site.mutate(() => next);
          }}
          title={confirming ? 'Allow adult content again?' : 'Turn adult content off for everyone?'}
        >
          <p className="m-0">
            {confirming
              ? 'Readers who turned adult content on in their settings will see it again.'
              : 'Readers keep their own setting, and it applies again if you allow adult content later.'}
          </p>
        </PasswordDialog>
      )}
      <section className="mt-8">
        <h2 className="m-0 text-xl font-medium">Default sources</h2>
        <p className="mt-2 text-sm text-muted">
          Used wherever a reader hasn't chosen a source themselves, including the home page and
          imports.
        </p>
        {sourceError && <Alert className="mt-4" severity="error">{sourceError}</Alert>}
        {sources.error && <Alert className="mt-4" severity="error">{sources.error}</Alert>}
        {sources.data && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {catalogCategories.map((category) => {
              const options = available.filter((source) => source.categories.includes(category));
              return (
                options.length > 0 && (
                  <Select
                    disabled={options.length === 1}
                    key={category}
                    label={categoryLabels[category]}
                    onChange={(value) => void chooseDefault(category, value)}
                    options={options.map((source) => ({ value: source.key, label: source.displayName }))}
                    value={defaultSources[category] ?? ''}
                  />
                )
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function Listing<T>({
  children,
  resource,
  pageHref,
}: {
  children: (results: T[]) => ReactNode;
  resource: Resource<Page<T>>;
  pageHref: (page: number) => string;
}) {
  if (resource.error) return <Alert severity="error">{resource.error}</Alert>;
  if (!resource.data) return <ListSkeleton label="Loading" />;
  return resource.data.results.length === 0 ? (
    <EmptyState title="Nothing to show" />
  ) : (
    <div className="fade-in">
      <ul className="m-0 p-0">{children(resource.data.results)}</ul>
      <Pagination maxPages={500} page={resource.data.page} pageHref={pageHref} totalPages={resource.data.totalPages} />
    </div>
  );
}

function Filter({ options, value, tab }: { options: string[]; value: string; tab: Tab }) {
  return (
    <nav aria-label="Filter" className="mono-sm mb-5 flex gap-4">
      {options.map((option) => (
        <Link
          aria-current={option === value ? 'page' : undefined}
          className={option === value ? 'text-ink no-underline' : 'text-muted no-underline hover:text-ink'}
          key={option}
          to={`/admin?tab=${tab}&status=${option}`}
        >
          {option}
        </Link>
      ))}
    </nav>
  );
}

export function AdminPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const [changingRole, setChangingRole] = useState<Account>();
  const visibleTabs = (Object.keys(tabs) as Tab[]).filter(
    (key) => key !== 'site' || auth.user?.role === 'system_manager',
  );
  const tab = visibleTabs.find((key) => key === searchParams.get('tab')) ?? 'reports';
  const page = Number(searchParams.get('page')) || 1;
  const query = searchParams.get('query') ?? '';
  const status =
    searchParams.get('status') ?? (tab === 'reports' ? 'open' : tab === 'reviews' ? 'public' : '');
  const path =
    tab === 'users'
      ? `/admin/users?page=${page}${query ? `&query=${encodeURIComponent(query)}` : ''}`
      : tab === 'notifications'
        ? `/admin/notifications?page=${page}`
        : tab === 'site'
          ? null
          : `/admin/${tab}?status=${status}&page=${page}`;
  const reports = useResource<Page<Report>>(tab === 'reports' ? path : null, true);
  const reviews = useResource<Page<ModeratedReview>>(tab === 'reviews' ? path : null, true);
  const users = useResource<Page<Account>>(tab === 'users' ? path : null, true);
  const notifications = useResource<Page<FailedNotification>>(tab === 'notifications' ? path : null, true);
  const pageHref = (next: number) => {
    const parameters = new URLSearchParams(searchParams);
    parameters.set('page', String(next));
    return `/admin?${parameters.toString()}`;
  };

  async function act(target: string, body: object, reload: () => void) {
    setError('');
    try {
      await auth.request(target, { method: 'PATCH', body: JSON.stringify(body) });
      reload();
    } catch (reason) {
      setError(errorMessage(reason, 'Could not save this change'));
    }
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('query')).trim();
    navigate(`/admin?tab=users${value ? `&query=${encodeURIComponent(value)}` : ''}`);
  }

  return (
    <div className="page-enter">
      <p className="eyebrow">Moderation</p>
      <h1 className="page-title">Admin</h1>
      <div className="mt-7 mb-6">
        <Tabs
          items={visibleTabs.map((key) => ({ active: key === tab, href: `/admin?tab=${key}`, label: tabs[key] }))}
          label="Admin sections"
        />
      </div>
      {error && <Alert className="mb-5" severity="error">{error}</Alert>}
      {tab === 'reports' && (
        <>
          <Filter options={['open', 'resolved']} tab={tab} value={status} />
          <Listing pageHref={pageHref} resource={reports}>
            {(results) =>
              results.map((report) => (
                <li className="grid list-none gap-3 border-b border-line-soft py-5" key={report.id}>
                  <p className="mono-sm m-0 text-faint">
                    {reportReasons[report.reason]} · reported by @{report.reporter.handle} on{' '}
                    {new Date(report.createdAt).toLocaleDateString()}
                    {report.resolution &&
                      ` · ${report.resolution === 'hidden' ? 'review hidden' : 'dismissed'}${report.moderator ? ` by @${report.moderator}` : ''}`}
                  </p>
                  <ReviewBlock review={report.review} />
                  {!report.resolution && (
                    <div className="flex gap-3">
                      <Button
                        onClick={() => void act(`/admin/reports/${report.id}`, { resolution: 'hidden' }, reports.reload)}
                        size="small"
                        variant="primary"
                      >
                        Hide review
                      </Button>
                      <Button
                        onClick={() => void act(`/admin/reports/${report.id}`, { resolution: 'dismissed' }, reports.reload)}
                        size="small"
                      >
                        Dismiss report
                      </Button>
                    </div>
                  )}
                </li>
              ))
            }
          </Listing>
        </>
      )}
      {tab === 'reviews' && (
        <>
          <Filter options={['public', 'private', 'hidden']} tab={tab} value={status} />
          <Listing pageHref={pageHref} resource={reviews}>
            {(results) =>
              results.map((review) => (
                <li className="grid list-none gap-3 border-b border-line-soft py-5" key={review.id}>
                  <ReviewBlock review={review} />
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      onClick={() => void act(`/admin/reviews/${review.id}`, { hidden: !review.hidden }, reviews.reload)}
                      size="small"
                    >
                      {review.hidden ? 'Restore review' : 'Hide review'}
                    </Button>
                    {review.openReports > 0 && (
                      <span className="mono-sm text-faint">{review.openReports} open reports</span>
                    )}
                  </div>
                </li>
              ))
            }
          </Listing>
        </>
      )}
      {tab === 'users' && (
        <>
          <form className="mb-6 grid max-w-xl gap-3 sm:grid-cols-[1fr_auto]" key={query} onSubmit={search} role="search">
            <MuiTextField
              defaultValue={query}
              name="query"
              placeholder="Email, handle or name"
              size="small"
              slotProps={{ htmlInput: { 'aria-label': 'Find accounts' } }}
              type="search"
            />
            <Button type="submit">
              Find
            </Button>
          </form>
          <Listing pageHref={pageHref} resource={users}>
            {(results) =>
              results.map((account) => (
                <li className="flex list-none flex-wrap items-center justify-between gap-3 border-b border-line-soft py-4" key={account.id}>
                  <span className="min-w-0">
                    <MuiLink component={Link} to={`/users/${account.handle}`} underline="always">
                      {account.displayName}
                    </MuiLink>{' '}
                    <span className="mono-sm text-faint">
                      @{account.handle} · {account.email} ·{' '}
                      {[
                        roleLabels[account.role],
                        !account.verifiedAt && 'unverified',
                        !account.isActive && 'deactivated',
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'active'}
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    {auth.user?.role === 'system_manager' &&
                      account.role !== 'system_manager' &&
                      (account.role === 'admin' || (account.verifiedAt && account.isActive)) && (
                        <Button
                          onClick={() => setChangingRole(account)}
                          size="small"
                        >
                          {account.role === 'admin' ? 'Remove administrator' : 'Make administrator'}
                        </Button>
                      )}
                    {account.role === 'member' && (
                      <Button
                        onClick={() => void act(`/admin/users/${account.id}`, { active: !account.isActive }, users.reload)}
                        size="small"
                      >
                        {account.isActive ? 'Deactivate' : 'Reactivate'}
                      </Button>
                    )}
                  </span>
                </li>
              ))
            }
          </Listing>
          {changingRole && (
            <RoleDialog
              account={changingRole}
              onClose={() => setChangingRole(undefined)}
              onSaved={users.reload}
            />
          )}
        </>
      )}
      {tab === 'notifications' && (
        <>
          <p className="mt-0 mb-5 max-w-3xl text-sm text-muted">
            Digests the mail server rejected three times in a row. Email notifications for those readers
            stay suspended until they turn them back on.
          </p>
          <Listing pageHref={pageHref} resource={notifications}>
            {(results) =>
              results.map((event) => {
                const href = itemHref(event.item);
                return (
                  <li className="grid list-none gap-1 border-b border-line-soft py-4" key={event.id}>
                    <p className="m-0 text-sm">
                      {href ? <MuiLink component={Link} to={href} underline="always">{event.item.title}</MuiLink> : event.item.title} ·{' '}
                      {event.release}
                    </p>
                    <p className="mono-sm m-0 text-faint">
                      @{event.user.handle} · {event.error ?? 'delivery failed'} ·{' '}
                      {new Date(event.createdAt).toLocaleString()}
                    </p>
                  </li>
                );
              })
            }
          </Listing>
        </>
      )}
      {tab === 'site' && <SitePanel />}
    </div>
  );
}
