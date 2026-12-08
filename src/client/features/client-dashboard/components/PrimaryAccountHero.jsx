import React, { useEffect, useRef, useState } from 'react';
import { formatLeverage } from '@/shared/utils/formatLeverage';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, Check, ChevronDown, Eye, EyeOff, Plus, Star, X } from 'lucide-react';
import { money } from '@/client/features/client-account/useLoad';

const num = (v) => Number(v) || 0;
const signed = (v) => `${num(v) >= 0 ? '+' : '−'}${money(Math.abs(num(v)))}`;

function Metric({ label, value, hidden, tone }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/25 bg-bg/40 px-3.5 py-3 backdrop-blur">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted/70">{label}</p>
      <p className="mt-1 truncate font-mono text-[15px] font-semibold" style={tone ? { color: tone } : undefined}>
        {hidden ? '••••' : value}
      </p>
    </div>
  );
}

/** Margin level as a small gauge. 0 means no open positions, so nothing to show. */
function MarginGauge({ level }) {
  const has = num(level) > 0;
  const pct = Math.min(100, (num(level) / 500) * 100);
  const color = !has ? 'var(--text-muted)' : level < 100 ? 'var(--negative)' : level < 200 ? 'var(--warning)' : 'var(--positive)';
  return (
    <div className="min-w-0 rounded-xl border border-border/25 bg-bg/40 px-3.5 py-3 backdrop-blur">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted/70">Margin level</p>
      <p className="mt-1 font-mono text-[15px] font-semibold" style={{ color }}>{has ? `${num(level).toFixed(0)}%` : '—'}</p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border/40">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${has ? pct : 0}%`, background: color }} />
      </div>
    </div>
  );
}

function AccountRows({ accounts, primary, onPick }) {
  return accounts.map((a) => {
    const current = a.login === primary.login;
    return (
      <button
        key={a.login}
        onClick={() => onPick(a.login)}
        className={`flex w-full items-center gap-3 px-4 py-3 text-left transition active:bg-surface-elevated md:hover:bg-surface-elevated ${current ? 'bg-brand/[0.06]' : ''}`}
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="font-mono text-[13.5px] font-semibold">#{a.login}</span>
            <span className="rounded px-1.5 py-0.5 text-[9px] font-black tracking-wider" style={{ color: a.accountType === 'DEMO' ? 'var(--warning)' : 'var(--positive)', background: `color-mix(in srgb, ${a.accountType === 'DEMO' ? 'var(--warning)' : 'var(--positive)'} 12%, transparent)` }}>
              {a.accountType === 'DEMO' ? 'DEMO' : 'LIVE'}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[11.5px] text-text-muted">{a.groupName || 'Standard'}</span>
        </span>
        <span className="shrink-0 text-right font-mono text-[12.5px] font-semibold">{money(a.equity)}</span>
        <span className="flex w-4 shrink-0 justify-center">{current && <Check size={15} className="text-brand" />}</span>
      </button>
    );
  });
}

function AccountSwitcher({ accounts, primary, onSelect, saving }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.target.closest?.('[data-switcher-sheet]')) return; // taps inside the mobile sheet are handled by its own buttons
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  if (accounts.length < 2) return null;
  const pick = (login) => { setOpen(false); if (login !== primary.login) onSelect(login); };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={saving}
        aria-expanded={open}
        className="flex h-8 items-center gap-1.5 rounded-lg border border-border/40 bg-surface/60 px-2.5 text-[11.5px] font-semibold text-text-muted transition hover:border-brand/40 hover:text-text disabled:opacity-60"
      >
        Switch primary <ChevronDown size={13} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Desktop / tablet: popover under the button */}
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 hidden max-h-80 w-72 overflow-y-auto rounded-xl border border-border/40 bg-surface shadow-2xl md:block">
          <AccountRows accounts={accounts} primary={primary} onPick={pick} />
        </div>
      )}

      {/* Phones: bottom sheet rendered on <body>, so no transformed parent can clip or offset it */}
      {open && createPortal(
        <div data-switcher-sheet className="fixed inset-0 z-[300] md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto rounded-t-3xl border-t border-border/40 bg-surface pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl animate-fade-up">
            <div className="sticky top-0 bg-surface px-4 pb-2 pt-3">
              <div className="mx-auto h-1 w-10 rounded-full bg-border/60" />
              <div className="mt-3 flex items-center justify-between">
                <p className="text-[14px] font-semibold">Primary account</p>
                <button onClick={() => setOpen(false)} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-elevated text-text-muted"><X size={15} /></button>
              </div>
              <p className="mt-0.5 text-[11.5px] text-text-muted">Shown on your dashboard.</p>
            </div>
            <AccountRows accounts={accounts} primary={primary} onPick={pick} />
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

export function PrimaryAccountHero({ name, accounts, primary, isDefault, onSelect, saving, hidden, onToggleHidden }) {
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const first = (name || 'Trader').split(' ')[0];

  const shell = 'relative rounded-2xl border border-border/40 p-5 md:p-7 shadow-card-subtle';
  const bg = { background: 'radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--brand) 20%, transparent) 0%, transparent 55%), linear-gradient(135deg, var(--surface-elevated), var(--surface))' };

  if (!primary) {
    return (
      <section className={shell} style={bg}>
        <p className="text-[12.5px] text-text-muted">{greeting}, {first}</p>
        <h1 className="mt-1 font-display text-[24px] font-semibold tracking-tight">Open your first trading account</h1>
        <p className="mt-2 max-w-md text-[13px] text-text-muted">Create a live or demo MT5 account to start trading. Your primary account will be featured here.</p>
        <button onClick={() => navigate('/client/accounts')} className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-5 text-[13px] font-semibold text-text-on-accent transition hover:bg-brand-hover">
          <Plus size={15} /> Create account
        </button>
      </section>
    );
  }

  const floating = num(primary.floating);
  const pos = floating >= 0;
  return (
    <section className={shell} style={bg}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-30 blur-3xl" style={{ background: 'var(--brand)' }} />
      </div>
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] text-text-muted">{greeting}, {first}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-brand">
              <Star size={11} fill="currentColor" /> Primary
            </span>
            <span className="font-mono text-[13px] font-semibold">#{primary.login}</span>
            <span className="rounded-full border border-border/40 px-2 py-0.5 text-[10.5px] font-semibold text-text-muted">{primary.accountType === 'DEMO' ? 'Demo' : 'Live'}</span>
            <span className="text-[11.5px] text-text-muted">{primary.groupName || 'Standard'}{primary.leverage ? ` · ${formatLeverage(primary.leverage)}` : ''}</span>
            <span className={`flex items-center gap-1 text-[11px] ${primary.isLive ? 'text-positive' : 'text-text-muted'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${primary.isLive ? 'bg-positive animate-pulse' : 'bg-text-muted/50'}`} />
              {primary.isLive ? 'Live' : 'Last known'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onToggleHidden} aria-label={hidden ? 'Show balances' : 'Hide balances'} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/40 bg-surface/60 text-text-muted transition hover:text-text">
            {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          <AccountSwitcher accounts={accounts} primary={primary} onSelect={onSelect} saving={saving} />
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-text-muted/70">Equity</p>
          <p className="mt-1 font-display text-[34px] font-semibold leading-none tracking-tight sm:text-[40px] md:text-[48px]">{hidden ? '••••••' : money(primary.equity)}</p>
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[12px] font-semibold" style={{ color: pos ? 'var(--positive)' : 'var(--negative)', background: `color-mix(in srgb, ${pos ? 'var(--positive)' : 'var(--negative)'} 12%, transparent)` }}>
            {hidden ? '••••' : signed(floating)} <span className="font-sans text-[11px] font-medium opacity-70">floating P&amp;L</span>
          </p>
        </div>
        <div className="flex w-full gap-2.5 md:w-auto">
          <button onClick={() => navigate('/client/finance/deposit')} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[13px] font-semibold text-text-on-accent shadow-lg md:flex-none transition hover:bg-brand-hover">
            <ArrowDownToLine size={15} /> Deposit
          </button>
          <button onClick={() => navigate('/client/finance/withdraw')} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border/50 bg-surface/60 px-5 md:flex-none text-[13px] font-semibold transition hover:border-brand/40">
            <ArrowUpFromLine size={15} /> Withdraw
          </button>
        </div>
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-2.5 md:grid-cols-5">
        <Metric label="Balance" value={money(primary.balance)} hidden={hidden} />
        <Metric label="Credit" value={money(primary.credit)} hidden={hidden} />
        <Metric label="Used margin" value={money(primary.margin)} hidden={hidden} />
        <Metric label="Free margin" value={money(primary.marginFree)} hidden={hidden} />
        <MarginGauge level={primary.marginLevel} />
      </div>
      {isDefault && accounts.length > 1 && (
        <p className="relative mt-3 text-[11.5px] text-text-muted/80">Showing your first live account. Use “Switch primary” to pick the account you want featured here.</p>
      )}
    </section>
  );
}
