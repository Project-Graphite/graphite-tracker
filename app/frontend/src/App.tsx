import type { ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams, type Location } from 'react-router';
import {
  FormPanelSkeleton,
  FormSkeleton,
  ListSkeleton,
  PageSkeleton,
  TabsSkeleton,
  UiProvider,
  type UiLinkProps,
} from '@project-graphite/ui';
import { useAuth } from './shared/auth';
import { catalogSections, discoverCategories } from './modules/catalog/catalog';
import { Shell } from './layout/Shell';
import { PosterGridSkeleton } from './shared/components/Skeleton';
import { AccountSettingsPage } from './modules/account/pages/AccountSettingsPage';
import { AdminPage } from './modules/admin/pages/AdminPage';
import { DiscoverPage } from './modules/catalog/pages/DiscoverPage';
import { HomePage } from './modules/catalog/pages/HomePage';
import { ImportBatchPage } from './modules/imports/pages/ImportBatchPage';
import { ImportPage } from './modules/imports/pages/ImportPage';
import { CreditsPage, PrivacyPage, TermsPage } from './modules/legal/pages/LegalPages';
import { LibraryPage } from './modules/library/pages/LibraryPage';
import { LoginPage } from './modules/account/pages/LoginPage';
import { NotFoundPage } from './layout/NotFoundPage';
import { NotificationSettingsPage } from './modules/notifications/pages/NotificationSettingsPage';
import { NotificationsPage } from './modules/notifications/pages/NotificationsPage';
import { ForgotPasswordPage, ResetPasswordPage } from './modules/account/pages/PasswordPages';
import { ProfilePage } from './modules/profile/pages/ProfilePage';
import { RegisterPage } from './modules/account/pages/RegisterPage';
import { SearchPage } from './modules/catalog/pages/SearchPage';
import { ProfileSettingsPage, SettingsLayout } from './modules/profile/pages/SettingsPage';
import { SourcesPage } from './modules/sources/pages/SourcesPage';
import { TitleDetailsPage } from './modules/catalog/pages/TitleDetailsPage';
import { TrackGamesPage } from './modules/library/pages/TrackGamesPage';
import { UnsubscribePage } from './modules/notifications/pages/UnsubscribePage';
import { VerifyPage } from './modules/account/pages/VerifyPage';

const listPage = (
  <PageSkeleton label="Loading your session">
    <ListSkeleton rows={6} />
  </PageSkeleton>
);

const tabbedPage = (
  <PageSkeleton label="Loading your session">
    <TabsSkeleton />
    <div className="mt-8">
      <FormSkeleton fields={3} />
    </div>
  </PageSkeleton>
);

function Protected({
  admin = false,
  children,
  skeleton = listPage,
}: {
  admin?: boolean;
  children: ReactNode;
  skeleton?: ReactNode;
}) {
  const auth = useAuth();
  const location = useLocation();
  if (!auth.ready) {
    return skeleton;
  }
  if (!auth.user) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }
  return admin && auth.user.role === 'member' ? <Navigate replace to="/" /> : children;
}

function DiscoverRoute() {
  const { category, section } = useParams();
  if (category === 'game') {
    return <Navigate replace to="/games" />;
  }
  const validCategory = discoverCategories.find((item) => item === category);
  const validSection = catalogSections.find((item) => item === section);
  return validCategory && validSection ? (
    <DiscoverPage category={validCategory} section={validSection} />
  ) : (
    <NotFoundPage />
  );
}

function SettingsRedirect() {
  const auth = useAuth();
  const location = useLocation();
  const { '*': section } = useParams();
  return auth.user ? (
    <Navigate
      replace
      to={`/users/${auth.user.handle}/settings${section ? `/${section}` : ''}${location.search}`}
    />
  ) : null;
}

function SignedOutLogin() {
  const auth = useAuth();
  const location = useLocation();
  if (!auth.ready) {
    return <FormPanelSkeleton label="Loading your session" />;
  }
  const from = (location.state as { from?: Location } | null)?.from;
  return auth.user ? <Navigate replace to={from ?? '/'} /> : <LoginPage />;
}

function RouterLink({ href, ...props }: UiLinkProps) {
  return <Link to={href} {...props} />;
}

export function App() {
  return (
    <UiProvider link={RouterLink}>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<HomePage />} />
          <Route path="discover/:category/:section" element={<DiscoverRoute />} />
          <Route path="discover" element={<Navigate replace to="/discover/movie/recent" />} />
          <Route path="titles/:category/:externalId" element={<TitleDetailsPage />} />
          <Route path="games" element={<TrackGamesPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route
            path="library"
            element={
              <Protected
                skeleton={
                  <PageSkeleton label="Loading your session">
                    <PosterGridSkeleton label="Loading your library" />
                  </PageSkeleton>
                }
              >
                <LibraryPage />
              </Protected>
            }
          />
          <Route path="notifications" element={<Protected><NotificationsPage /></Protected>} />
          <Route path="import" element={<Protected><ImportPage /></Protected>} />
          <Route path="import/:id" element={<Protected><ImportBatchPage /></Protected>} />
          <Route path="settings/*" element={<Protected skeleton={tabbedPage}><SettingsRedirect /></Protected>} />
          <Route path="admin" element={<Protected admin skeleton={tabbedPage}><AdminPage /></Protected>} />
          <Route path="users/:handle" element={<ProfilePage />} />
          <Route path="users/:handle/settings" element={<Protected skeleton={tabbedPage}><SettingsLayout /></Protected>}>
            <Route index element={<ProfileSettingsPage />} />
            <Route path="account" element={<AccountSettingsPage />} />
            <Route path="notifications" element={<NotificationSettingsPage />} />
            <Route path="sources" element={<SourcesPage />} />
          </Route>
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="credits" element={<CreditsPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="verify" element={<VerifyPage />} />
          <Route path="login" element={<SignedOutLogin />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="unsubscribe" element={<UnsubscribePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </UiProvider>
  );
}
