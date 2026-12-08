import React, { useState } from 'react';
import { Mail, HardDrive, BarChart3 } from 'lucide-react';
import { SettingsCard } from '@/features/settings/components/SettingsCard';
import { ToggleRow } from '@/features/settings/components/SettingsForm';
import { accountApi } from './accountApi';
import { LoadState, SaveBar } from './shared';
import { useLoad } from './useLoad';

const GROUPS = [
  {
    title: 'Email & security', desc: 'Alerts about sign-ins and your account.', Icon: Mail,
    rows: [
      ['emailLogin', 'Sign-in alerts', 'An email when your account is used to sign in from a new device.'],
      ['emailSecurity', 'Security alerts', 'Changes to your password or account security.'],
      ['emailTickets', 'Support replies', 'An email when support replies to one of your tickets.'],
      ['emailMarketing', 'Offers and news', 'Occasional product news and promotions.'],
    ],
  },
  {
    title: 'Platform', desc: 'News about the platform itself.', Icon: HardDrive,
    rows: [
      ['platformMaint', 'Maintenance notices', 'Advance notice of planned downtime.'],
      ['platformAnnounce', 'Announcements', 'New features and platform updates.'],
      ['platformReport', 'Account reports', 'Periodic summaries of your account activity.'],
      ['dailyDigest', 'Daily digest', 'One email a day instead of separate messages.'],
    ],
  },
  {
    title: 'Trading', desc: 'Alerts about your MT5 accounts.', Icon: BarChart3,
    rows: [
      ['tradeExecution', 'Order executions', 'When your orders are filled, changed or closed.'],
      ['tradeMargin', 'Margin warnings', 'When your margin level gets low.'],
    ],
  },
];

function NotificationsForm({ initial, onSaved }) {
  const [draft, setDraft] = useState(initial.settings.notifications);
  const [state, setState] = useState({ saving: false, saved: false, error: '' });

  const dirty = Object.keys(draft).some((k) => draft[k] !== initial.settings.notifications[k]);

  const submit = async (e) => {
    e.preventDefault();
    setState({ saving: true, saved: false, error: '' });
    try {
      onSaved(await accountApi.savePreferences({ notifications: draft }));
      setState({ saving: false, saved: true, error: '' });
    } catch (err) {
      setState({ saving: false, saved: false, error: err.message || 'Could not save your settings.' });
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5 animate-fade-in">
      {GROUPS.map(({ title, desc, Icon, rows }) => (
        <SettingsCard key={title} title={title} desc={desc} Icon={Icon}>
          <div className="space-y-1">
            {rows.map(([key, label, d]) => (
              <ToggleRow key={key} label={label} desc={d} val={!!draft[key]} onChange={(v) => { setDraft((s) => ({ ...s, [key]: v })); setState((s) => ({ ...s, saved: false })); }} />
            ))}
          </div>
        </SettingsCard>
      ))}
      <SaveBar saving={state.saving} saved={state.saved && !dirty} error={state.error} dirty={dirty} label="Save notification settings" />
    </form>
  );
}

export function ClientNotificationsSection() {
  const { data, loading, error, reload, setData } = useLoad(accountApi.preferences);
  return (
    <LoadState loading={loading} error={error} onRetry={reload}>
      {data && <NotificationsForm initial={data} onSaved={setData} />}
    </LoadState>
  );
}
