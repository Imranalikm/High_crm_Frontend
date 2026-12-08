import React, { useMemo, useState } from 'react';
import { Activity, Landmark, Layers, Wallet } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { LoadState } from '@/client/features/client-account/shared';
import { useLoad, money } from '@/client/features/client-account/useLoad';
import { accountApi } from '@/client/features/client-account/accountApi';
import { useLiveMt5Accounts } from '@/shared/hooks/useLiveMt5Accounts';
import { useLiveMt5Positions } from '@/shared/hooks/useLiveMt5Positions';
import { PrimaryAccountHero } from '../components/PrimaryAccountHero';
import { AccountsPanel, FundsChart, KycCard, PrimaryPositions, StatTile } from '../components/DashboardPanels';
import { NotificationsWidget } from '../components/NotificationsWidget';

const num = (v) => Number(v) || 0;
const tone = (v) => (num(v) >= 0 ? 'var(--positive)' : 'var(--negative)');

/** Overlay the socket feed on the server snapshot so numbers move in real time. */
function withFeed(account, feed) {
  if (!feed) return account;
  return {
    ...account,
    balance: num(feed.balance), equity: num(feed.equity), credit: num(feed.credit),
    margin: num(feed.margin), marginFree: num(feed.marginFree), marginLevel: num(feed.marginLevel),
    floating: num(feed.floating ?? feed.profit), isLive: true,
  };
}

export function ClientDashboardPage() {
  const { data, loading, error, reload, setData } = useLoad(accountApi.overview);
  const { byLogin } = useLiveMt5Accounts();
  const { positions } = useLiveMt5Positions();
  const [hidden, setHidden] = useState(() => localStorage.getItem('dash_hide_balances') === '1');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const accounts = useMemo(
    () => (data?.accounts || []).map((a) => withFeed(a, byLogin[a.login])),
    [data, byLogin],
  );
  const primary = accounts.find((a) => a.login === data?.primaryLogin) || null;
  const live = accounts.filter((a) => a.accountType !== 'DEMO');
  const totals = useMemo(() => ({
    floating: live.reduce((s, a) => s + num(a.floating), 0),
    equity: live.reduce((s, a) => s + num(a.equity), 0),
  }), [live]);
  const primaryPositions = useMemo(
    () => positions.filter((p) => primary && String(p.login) === primary.login).sort((a, b) => Number(b.positionId) - Number(a.positionId)),
    [positions, primary],
  );
  const openCount = positions.filter((p) => accounts.some((a) => a.login === String(p.login))).length;

  const toggleHidden = () => setHidden((h) => { localStorage.setItem('dash_hide_balances', h ? '0' : '1'); return !h; });

  const selectPrimary = async (login) => {
    const prev = data;
    setSaving(true); setSaveError('');
    setData({ ...data, primaryLogin: login, primaryIsDefault: false });
    try {
      await accountApi.setPrimary(login);
    } catch (e) {
      setData(prev);
      setSaveError(e.message || 'Could not update your primary account.');
    } finally { setSaving(false); }
  };

  return (
    <PageShell>
      <LoadState loading={loading} error={error} onRetry={reload}>
        {data && (
          <div className="space-y-5 animate-fade-up">
            {saveError && <p className="rounded-xl border border-negative/30 bg-negative/10 px-4 py-2.5 text-[12.5px] text-negative">{saveError}</p>}

            <PrimaryAccountHero
              name={data.user?.name}
              accounts={accounts}
              primary={primary}
              isDefault={data.primaryIsDefault}
              onSelect={selectPrimary}
              saving={saving}
              hidden={hidden}
              onToggleHidden={toggleHidden}
            />

            <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <StatTile label="Portfolio value" value={hidden ? '••••' : money(data.balances.portfolio)} sub="Wallet + live balances" Icon={Layers} />
              <StatTile label="Wallet" value={hidden ? '••••' : money(data.balances.wallet)} sub="Available to deposit or withdraw" Icon={Wallet} />
              <StatTile label="Floating P&L" value={hidden ? '••••' : `${num(totals.floating) >= 0 ? '+' : '−'}${money(Math.abs(totals.floating))}`} tone={tone(totals.floating)} sub="All live accounts" Icon={Activity} />
              <StatTile label="Open positions" value={String(openCount)} sub={`${live.length} live account${live.length === 1 ? '' : 's'}`} Icon={Landmark} />
            </section>

            <section className="grid grid-cols-12 gap-5">
              <div className="col-span-12 space-y-5 xl:col-span-8">
                {primary && <PrimaryPositions rows={primaryPositions} />}
                <FundsChart monthly={data.finance.monthly} />
              </div>
              <div className="col-span-12 space-y-5 xl:col-span-4">
                <KycCard status={data.kyc.status} />
                <AccountsPanel accounts={accounts} primaryLogin={data.primaryLogin} onSelect={selectPrimary} saving={saving} />
                <div className="h-[380px]"><NotificationsWidget /></div>
              </div>
            </section>
          </div>
        )}
      </LoadState>
    </PageShell>
  );
}

export default ClientDashboardPage;
