import { Menu } from '@project-graphite/ui';
import { useAuth } from '../../../shared/auth';

export function AccountMenu({ onSignOut }: { onSignOut: () => void }) {
  const auth = useAuth();
  if (!auth.user) return null;
  const { displayName, handle, role } = auth.user;

  return (
    <Menu
      header={
        <div className="border-b border-line px-4 py-3">
          <p className="m-0 truncate text-sm text-ink">{displayName}</p>
          <p className="mono-sm m-0 truncate text-faint">@{handle}</p>
        </div>
      }
      items={[
        { label: 'Your profile', href: `/users/${handle}` },
        { label: 'Settings', href: `/users/${handle}/settings` },
        { label: 'Notifications', href: '/notifications' },
        ...(role === 'member' ? [] : [{ label: 'Admin', href: '/admin' }]),
        { label: 'Sign out', onSelect: onSignOut, separated: true },
      ]}
      label="Account"
      trigger={displayName.charAt(0).toUpperCase()}
      triggerLabel={`Account menu for ${displayName}`}
    />
  );
}
