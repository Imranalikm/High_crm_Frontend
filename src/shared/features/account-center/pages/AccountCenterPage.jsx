import React, { useMemo } from 'react';
import { useParams, useLocation, NavLink } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { PageShell } from '@/components/layout/PageShell';

// Icons
import { User, Lock, Bell, History, Key, ShieldCheck } from 'lucide-react';

// Subcomponents
import { OverviewSection } from '../components/OverviewSection';
import { ProfileSection } from '../components/ProfileSection';
import { SecuritySection } from '../components/SecuritySection';
import { NotificationsSection } from '../components/NotificationsSection';
import { ActivityLogSection } from '../components/ActivityLogSection';
import { ApiKeysSection } from '../components/ApiKeysSection';
import { InstallAppCard } from '@/shared/features/pwa/InstallAppCard';
import { ClientOverviewSection } from '@/client/features/client-account/ClientOverviewSection';
import { ClientProfileSection } from '@/client/features/client-account/ClientProfileSection';
import { ClientNotificationsSection } from '@/client/features/client-account/ClientNotificationsSection';
import { ClientActivitySection } from '@/client/features/client-account/ClientActivitySection';
import { ClientSecuritySection } from '@/client/features/client-account/ClientSecuritySection';

export function AccountCenterPage() {
  const { user } = useAuth();
  const { tab } = useParams();
  const location = useLocation();

  // Determine portal prefix from location (e.g. /admin or /client)
  const isAdminPortal = location.pathname.startsWith('/admin');

  // Define tab items
  const tabItems = useMemo(() => {
    // Clients: real data only. No fake sessions, 2FA or API keys until those exist.
    if (!isAdminPortal) {
      return [
        { id: 'overview', label: 'Overview', icon: ShieldCheck },
        { id: 'profile', label: 'Profile & Preferences', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Password', icon: Lock },
        { id: 'activity', label: 'Activity', icon: History },
      ];
    }
    const items = [
      { id: 'overview', label: 'Overview', icon: ShieldCheck },
      { id: 'profile', label: 'Profile Details', icon: User },
      { id: 'security', label: 'Security & 2FA', icon: Lock },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'activity', label: 'Activity Log', icon: History },
    ];

    // API Keys only for Traders (Client) and Super Admin
    if (user?.role === 'client' || user?.role === 'super-admin') {
      items.push({ id: 'api-keys', label: 'API Keys', icon: Key });
    }

    return items;
  }, [user, isAdminPortal]);

  // Set active tab based on param, defaulting to overview (or profile if accessed via settings path)
  const activeTabId = tabItems.some(item => item.id === tab)
    ? tab
    : (location.pathname.endsWith('/settings') ? 'profile' : 'overview');

  const renderClientSection = () => {
    switch (activeTabId) {
      case 'profile': return <ClientProfileSection />;
      case 'notifications': return <ClientNotificationsSection />;
      case 'security': return <ClientSecuritySection />;
      case 'activity': return <ClientActivitySection />;
      default: return <ClientOverviewSection />;
    }
  };

  const renderActiveSection = () => {
    if (!isAdminPortal) return renderClientSection();
    switch (activeTabId) {
      case 'overview':
        return <OverviewSection user={user} />;
      case 'profile':
        return <ProfileSection user={user} />;
      case 'security':
        return <SecuritySection user={user} />;
      case 'notifications':
        return <NotificationsSection user={user} />;
      case 'activity':
        return <ActivityLogSection user={user} />;
      case 'api-keys':
        return <ApiKeysSection user={user} />;
      default:
        return <OverviewSection user={user} />;
    }
  };

  // Content render wrapped in Portal-specific shell
  const content = (
    <div className="space-y-5 md:space-y-6">
      {/* Page Header Banner */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.22em]" style={{ color: 'color-mix(in srgb, var(--text-muted) 76%, transparent)' }}>
          Personal Account Center
        </p>
        <h1 className="font-heading font-black text-[21px] md:text-[23px] tracking-[-0.04em] text-text mt-1">
          My Account
        </h1>
        <p className="text-[12.5px] md:text-[13.5px] text-text-muted/60 mt-1.5">
          {isAdminPortal
            ? 'Manage your credentials, active sessions, preferences, and programmatic API access.'
            : 'Your profile, preferences, password and account activity.'}
        </p>
      </div>

      {/* Client portal: section tabs (the sidebar menu is not available on phones) */}
      {!isAdminPortal && (
        <nav
          aria-label="Account sections"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {tabItems.map(({ id, label, icon: TabIcon }) => {
            const active = id === activeTabId;
            return (
              <NavLink
                key={id}
                to={`/client/account/${id}`}
                replace
                aria-current={active ? 'page' : undefined}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[12.5px] font-semibold transition-colors ${active ? 'border-brand bg-brand text-text-on-accent' : 'border-border/40 bg-surface-elevated text-text-muted'}`}
              >
                <TabIcon size={14} />
                {label}
              </NavLink>
            );
          })}
        </nav>
      )}

      {!isAdminPortal && activeTabId === 'overview' && <InstallAppCard />}

      {/* Active Section Viewport */}
      <div className="w-full min-w-0">
        {renderActiveSection()}
      </div>
    </div>
  );

  if (isAdminPortal) {
    return <PageShell>{content}</PageShell>;
  }

  return <div className="w-full animate-fade-in">{content}</div>;
}

export default AccountCenterPage;
