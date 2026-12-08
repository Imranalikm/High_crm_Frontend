import React from 'react';
import { formatLeverage } from '@/shared/utils/formatLeverage';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Clock3, ShieldAlert, Star } from 'lucide-react';
import { money } from '@/client/features/client-account/useLoad';

const num = (v) => Number(v) || 0;

export function Panel({ title, action, onAction, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-border/40 bg-surface-elevated shadow-card-subtle ${className}`}>
      <div className="flex items-center justify-between px-5 pt-4">
        <h3 className="text-[13px] font-semibold tracking-tight">{title}</h3>
        {action && (
          <button onClick={onAction} className="flex items-center gap-1 text-[11.5px] font-semibold text-brand transition hover:underline">
            {action} <ArrowRight size={12} />
          </button>
        )}
      </div>
      <div className="p-5 pt-3">{children}</div>
    </div>
  );
}

export function StatTile({ label, value, sub, tone, Icon }) {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface-elevated px-4 py-3.5 shadow-card-subtle">
      <div className="flex items-center justify-between">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-text-muted/70">{label}</p>
        {Icon && <Icon size={14} className="text-text-muted/60" />}
      </div>
      <p className="mt-1.5 font-mono text-[19px] font-semibold" style={tone ? { color: tone } : undefined}>{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-text-muted">{sub}</p>}
    </div>
  );
}

export function PrimaryPositions({ rows }) {
  const navigate = useNavigate();
  const shown = rows.slice(0, 6);
  return (
    <Panel title="Open positions · primary account" action="View all" onAction={() => navigate('/client/trading/positions')}>
      {!shown.length ? (
        <p className="py-8 text-center text-[12.5px] text-text-muted">No open positions on this account.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="text-left text-[10.5px] uppercase tracking-wider text-text-muted/70">
                <th className="pb-2 font-semibold">Symbol</th><th className="pb-2 font-semibold">Type</th>
                <th className="pb-2 text-right font-semibold">Lots</th><th className="pb-2 text-right font-semibold">Open</th>
                <th className="pb-2 text-right font-semibold">Current</th><th className="pb-2 text-right font-semibold">Profit</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const buy = String(p.side).toLowerCase() === 'buy';
                return (
                  <tr key={p.positionId} className="border-t border-border/20">
                    <td className="py-2.5 font-semibold">{p.symbol}</td>
                    <td className="py-2.5"><span className="rounded px-1.5 py-0.5 text-[10.5px] font-bold uppercase" style={{ color: buy ? 'var(--positive)' : 'var(--negative)', background: `color-mix(in srgb, ${buy ? 'var(--positive)' : 'var(--negative)'} 12%, transparent)` }}>{p.side}</span></td>
                    <td className="py-2.5 text-right font-mono">{num(p.lots).toFixed(2)}</td>
                    <td className="py-2.5 text-right font-mono text-text-muted">{p.priceOpen}</td>
                    <td className="py-2.5 text-right font-mono">{p.priceCurrent}</td>
                    <td className="py-2.5 text-right font-mono font-semibold" style={{ color: num(p.profit) >= 0 ? 'var(--positive)' : 'var(--negative)' }}>{num(p.profit) >= 0 ? '+' : '−'}{money(Math.abs(num(p.profit)))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length > shown.length && <p className="pt-3 text-center text-[11.5px] text-text-muted">+{rows.length - shown.length} more</p>}
        </div>
      )}
    </Panel>
  );
}

export function AccountsPanel({ accounts, primaryLogin, onSelect, saving }) {
  const navigate = useNavigate();
  return (
    <Panel title="Your accounts" action="Manage" onAction={() => navigate('/client/accounts')}>
      {!accounts.length ? (
        <p className="py-6 text-center text-[12.5px] text-text-muted">No trading accounts yet.</p>
      ) : (
        <ul className="space-y-2">
          {accounts.map((a) => {
            const isPrimary = a.login === primaryLogin;
            return (
              <li key={a.login} className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 ${isPrimary ? 'border-brand/40 bg-brand/5' : 'border-border/30'}`}>
                <button
                  onClick={() => !isPrimary && onSelect(a.login)}
                  disabled={saving || isPrimary}
                  title={isPrimary ? 'Primary account' : 'Make primary'}
                  aria-label={isPrimary ? 'Primary account' : 'Make primary'}
                  className={`shrink-0 transition ${isPrimary ? 'text-brand' : 'text-text-muted/40 hover:text-brand'}`}
                >
                  <Star size={16} fill={isPrimary ? 'currentColor' : 'none'} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[12.5px] font-semibold">#{a.login} <span className="font-sans text-[10.5px] font-medium text-text-muted">{a.accountType === 'DEMO' ? 'Demo' : 'Live'}</span></p>
                  <p className="truncate text-[11px] text-text-muted">{a.groupName || 'Standard'}{a.leverage ? ` · ${formatLeverage(a.leverage)}` : ''}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[12.5px] font-semibold">{money(a.equity)}</p>
                  <p className="font-mono text-[11px]" style={{ color: num(a.floating) >= 0 ? 'var(--positive)' : 'var(--negative)' }}>{num(a.floating) >= 0 ? '+' : '−'}{money(Math.abs(num(a.floating)))}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

export function FundsChart({ monthly }) {
  const max = Math.max(1, ...monthly.flatMap((m) => [m.deposits, m.withdrawals]));
  const label = (m) => new Date(`${m}-01T00:00:00`).toLocaleString('en-US', { month: 'short' });
  const empty = monthly.every((m) => !m.deposits && !m.withdrawals);
  return (
    <Panel title="Funding · last 6 months">
      {empty ? (
        <p className="py-8 text-center text-[12.5px] text-text-muted">No approved deposits or withdrawals yet.</p>
      ) : (
        <>
          <div className="flex h-32 items-end gap-3">
            {monthly.map((m) => (
              <div key={m.month} className="flex h-full flex-1 flex-col justify-end gap-1.5" title={`${label(m.month)} · in ${money(m.deposits)} · out ${money(m.withdrawals)}`}>
                <div className="flex flex-1 items-end justify-center gap-1">
                  <div className="w-full max-w-[14px] rounded-t bg-positive/80" style={{ height: `${(m.deposits / max) * 100}%`, minHeight: m.deposits ? 3 : 0 }} />
                  <div className="w-full max-w-[14px] rounded-t bg-brand/70" style={{ height: `${(m.withdrawals / max) * 100}%`, minHeight: m.withdrawals ? 3 : 0 }} />
                </div>
                <span className="text-center text-[10.5px] text-text-muted">{label(m.month)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4 text-[11px] text-text-muted">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-positive/80" />Deposits</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-brand/70" />Withdrawals</span>
          </div>
        </>
      )}
    </Panel>
  );
}

const KYC = {
  approved: { Icon: BadgeCheck, tone: 'var(--positive)', title: 'Identity verified', text: 'Your account is fully verified.' },
  pending: { Icon: Clock3, tone: 'var(--warning)', title: 'Verification in review', text: 'We are reviewing your documents.' },
  rejected: { Icon: ShieldAlert, tone: 'var(--negative)', title: 'Verification needs attention', text: 'Your documents were not accepted. Please resubmit.' },
  not_submitted: { Icon: ShieldAlert, tone: 'var(--warning)', title: 'Verify your identity', text: 'Complete verification to unlock withdrawals and higher limits.' },
};

export function KycCard({ status }) {
  const navigate = useNavigate();
  const k = KYC[status] || KYC.not_submitted;
  const done = status === 'approved';
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-border/40 bg-surface-elevated px-5 py-4 shadow-card-subtle">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ color: k.tone, background: `color-mix(in srgb, ${k.tone} 14%, transparent)` }}><k.Icon size={19} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold">{k.title}</p>
        <p className="text-[11.5px] text-text-muted">{k.text}</p>
      </div>
      {!done && status !== 'pending' && (
        <button onClick={() => navigate('/client/kyc')} className="shrink-0 rounded-lg bg-brand px-3.5 py-2 text-[12px] font-semibold text-text-on-accent transition hover:bg-brand-hover">Verify</button>
      )}
    </div>
  );
}
