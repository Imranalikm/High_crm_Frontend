import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Wallet, TrendingUp, ArrowDownToLine, ArrowUpFromLine, Monitor } from 'lucide-react';
import { SettingsCard } from '@/features/settings/components/SettingsCard';
import { accountApi } from './accountApi';
import { LoadState } from './shared';
import { useLoad, money } from './useLoad';

const KYC = {
  approved: { label: 'Verified', color: 'var(--positive)', Icon: ShieldCheck, text: 'Your identity is verified. All features are unlocked.' },
  pending: { label: 'Under review', color: 'var(--warning)', Icon: ShieldAlert, text: 'Your documents are being reviewed.' },
  rejected: { label: 'Rejected', color: 'var(--negative)', Icon: ShieldAlert, text: 'Your verification was rejected. Please resubmit.' },
  not_submitted: { label: 'Not verified', color: 'var(--negative)', Icon: ShieldAlert, text: 'Verify your identity to deposit, withdraw and open live accounts.' },
};

function Kpi({ label, value, sub, color }) {
  return (
    <div className="rounded-[10px] border border-border/40 bg-surface-elevated p-4">
      <span className="text-[10.5px] font-black uppercase tracking-[0.12em] text-text-muted">{label}</span>
      <div className="mt-2 font-mono text-[22px] font-black leading-none tracking-[-0.03em]" style={{ color: color || 'var(--text)' }}>{value}</div>
      {sub && <div className="mt-1.5 text-[11px] text-text-muted">{sub}</div>}
    </div>
  );
}

function MonthlyBars({ monthly }) {
  const max = Math.max(1, ...monthly.flatMap((m) => [m.deposits, m.withdrawals]));
  const label = (m) => new Date(`${m}-01T00:00:00`).toLocaleString('en-GB', { month: 'short' });
  return (
    <div>
      <div className="flex h-[120px] items-end gap-3">
        {monthly.map((m) => (
          <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-[100px] w-full items-end justify-center gap-1">
              <div title={`Deposits ${money(m.deposits)}`} className="w-3 rounded-t-[3px] bg-positive/80" style={{ height: `${Math.max(2, (m.deposits / max) * 100)}%` }} />
              <div title={`Withdrawals ${money(m.withdrawals)}`} className="w-3 rounded-t-[3px] bg-warning/80" style={{ height: `${Math.max(2, (m.withdrawals / max) * 100)}%` }} />
            </div>
            <span className="text-[10.5px] text-text-muted">{label(m.month)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-positive/80" /> Deposits</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-warning/80" /> Withdrawals</span>
      </div>
    </div>
  );
}

export function ClientOverviewSection() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(accountApi.overview);

  return (
    <LoadState loading={loading} error={error} onRetry={reload}>
      {data && (() => {
        const kyc = KYC[data.kyc.status] || KYC.not_submitted;
        const KycIcon = kyc.icon;
        const f = data.finance;
        return (
          <div className="flex flex-col gap-5 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-border/40 bg-surface-elevated p-5">
              <div className="min-w-0">
                <h2 className="truncate font-heading text-[20px] font-semibold tracking-[-0.02em] text-text">{data.user.name}</h2>
                <p className="mt-0.5 text-[12.5px] text-text-muted">{data.user.email}{data.user.country ? ` · ${data.user.country}` : ''}</p>
                <p className="mt-0.5 text-[11.5px] text-text-muted/70">Member since {new Date(data.user.memberSince).toLocaleDateString('en-GB', { dateStyle: 'medium' })}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/client/kyc')}
                className="flex max-w-[340px] cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 text-left"
                style={{ borderColor: `color-mix(in srgb, ${kyc.color} 25%, transparent)`, background: `color-mix(in srgb, ${kyc.color} 6%, transparent)` }}
              >
                <KycIcon size={18} style={{ color: kyc.color }} className="mt-0.5 shrink-0" />
                <span>
                  <span className="block text-[13px] font-bold" style={{ color: kyc.color }}>Identity: {kyc.label}</span>
                  <span className="block text-[11.5px] text-text-muted">{data.kyc.rejectionReason || kyc.text}</span>
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label="Portfolio" value={money(data.balances.portfolio)} sub="wallet + live MT5 balance" />
              <Kpi label="Wallet" value={money(data.balances.wallet)} />
              <Kpi label="MT5 equity" value={money(data.balances.mt5Equity)} sub={`balance ${money(data.balances.mt5Balance)}`} />
              <Kpi
                label="Floating P/L"
                value={`${data.trading.floatingProfit >= 0 ? '+' : '-'}${money(Math.abs(data.trading.floatingProfit))}`}
                color={data.trading.floatingProfit > 0 ? 'var(--positive)' : data.trading.floatingProfit < 0 ? 'var(--negative)' : undefined}
                sub={`${data.trading.openPositions} open position${data.trading.openPositions === 1 ? '' : 's'}`}
              />
            </div>

            <SettingsCard
              title="My MT5 accounts"
              desc="Live balances from your trading accounts."
              Icon={Monitor}
              action={<button type="button" onClick={() => navigate('/client/trading')} className="cursor-pointer text-[12px] font-semibold text-brand hover:underline">Open trading</button>}
            >
              {data.accounts.length === 0 ? (
                <p className="text-[12.5px] text-text-muted">You don't have an MT5 account yet.</p>
              ) : (
                <div className="divide-y divide-border/15">
                  {data.accounts.map((a) => (
                    <div key={a.login} className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                      <div>
                        <span className="font-mono text-[13px] font-bold text-text">#{a.login}</span>
                        <span className="ml-2 text-[11.5px] text-text-muted">{a.groupName}{a.accountType === 'DEMO' ? ' · Demo' : ''}</span>
                      </div>
                      <div className="flex gap-6 font-mono text-[12.5px]">
                        <span><span className="text-text-muted">Bal </span>{money(a.balance)}</span>
                        <span><span className="text-text-muted">Eq </span>{money(a.equity)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SettingsCard>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <SettingsCard title="Funding report" desc="Totals across all your deposits and withdrawals." Icon={Wallet}>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['Deposited', f.deposits.approved.total, `${f.deposits.approved.count} approved`, ArrowDownToLine, 'var(--positive)'],
                    ['Withdrawn', f.withdrawals.approved.total, `${f.withdrawals.approved.count} approved`, ArrowUpFromLine, 'var(--warning)'],
                    ['Deposits pending', f.deposits.pending.total, `${f.deposits.pending.count} awaiting review`],
                    ['Withdrawals pending', f.withdrawals.pending.total, `${f.withdrawals.pending.count} awaiting review`],
                  ].map(([label, value, sub, Icon, color]) => (
                    <div key={label}>
                      <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-text-muted/70">
                        {Icon && <Icon size={11} style={{ color }} />}{label}
                      </span>
                      <span className="font-mono text-[16px] font-semibold text-text">{money(value)}</span>
                      <span className="block text-[11px] text-text-muted">{sub}</span>
                    </div>
                  ))}
                </div>
              </SettingsCard>
              <SettingsCard title="Last 6 months" desc="Approved deposits and withdrawals per month." Icon={TrendingUp}>
                <MonthlyBars monthly={f.monthly} />
              </SettingsCard>
            </div>
          </div>
        );
      })()}
    </LoadState>
  );
}
