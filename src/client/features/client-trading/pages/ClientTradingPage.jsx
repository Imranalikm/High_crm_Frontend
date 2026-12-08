import React, { useEffect, useMemo, useState } from 'react';
import { formatLeverage } from '@/shared/utils/formatLeverage';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Activity, BarChart3, Clock3, Download, History, LayoutGrid, ListOrdered, RefreshCw, TrendingDown, TrendingUp, Wallet,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLiveMt5Accounts, withLive } from '@/shared/hooks/useLiveMt5Accounts';
import { useLiveMt5Positions } from '@/shared/hooks/useLiveMt5Positions';
import { exportRows } from '@/shared/utils/exporters';
import { clientTradingService } from '../services/clientTradingService';

/* ─── formatting ──────────────────────────────────────────── */
const num = (v) => Number(v) || 0;
const money = (n, signed = false) => {
  const v = num(n);
  const body = `$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (!signed) return v < 0 ? `-${body}` : body;
  return `${v >= 0 ? '+' : '-'}${body}`;
};
const plColor = (v) => (num(v) > 0 ? 'var(--positive)' : num(v) < 0 ? 'var(--negative)' : 'var(--text-muted)');
const when = (t) => (t ? new Date(t).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const ymd = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => ymd(new Date(Date.now() - n * 86400000));
const dash = (v) => (v === null || v === undefined || v === '' || v === 0 ? '—' : v);

const TABS = [
  { id: 'overview', label: 'Accounts', Icon: LayoutGrid },
  { id: 'positions', label: 'Open Positions', Icon: Activity },
  { id: 'pending', label: 'Pending Orders', Icon: Clock3 },
  { id: 'orders', label: 'Order History', Icon: ListOrdered },
  { id: 'history', label: 'Trade History', Icon: History },
];

const RANGES = [
  { id: '7', label: 'Last 7 days' },
  { id: '30', label: 'Last 30 days' },
  { id: '90', label: 'Last 90 days' },
  { id: '365', label: 'Last 12 months' },
];

/* ─── small UI pieces ─────────────────────────────────────── */
function Stat({ label, value, sub, color, Icon }) {
  return (
    <div className="rounded-[10px] border border-border/40 bg-surface-elevated p-4 shadow-card-subtle">
      <div className="flex items-center justify-between">
        <span className="text-[10px] sm:text-[10.5px] font-black uppercase tracking-[0.1em] sm:tracking-[0.12em] text-text-muted">{label}</span>
        {Icon && <Icon size={14} style={{ color: color || 'var(--text-muted)' }} />}
      </div>
      <div className="mt-2 font-mono text-[18px] sm:text-[22px] font-black tracking-[-0.03em] leading-none" style={{ color: color || 'var(--text)' }}>{value}</div>
      {sub && <div className="mt-1.5 text-[11px] text-text-muted">{sub}</div>}
    </div>
  );
}

function SideBadge({ side }) {
  const buy = side === 'BUY';
  return (
    <span
      className="inline-block rounded-[5px] px-2 py-0.5 text-[10.5px] font-bold tracking-wide"
      style={{
        color: buy ? 'var(--positive)' : 'var(--negative)',
        background: `color-mix(in srgb, ${buy ? 'var(--positive)' : 'var(--negative)'} 10%, transparent)`,
      }}
    >
      {side}
    </span>
  );
}

function DataTable({ columns, rows, empty, loading, error, footer }) {
  if (loading) return <div className="px-5 py-12 text-center text-[12.5px] text-text-muted">Loading…</div>;
  if (error) return <div className="px-5 py-12 text-center text-[12.5px] text-negative">{error}</div>;
  if (!rows.length) return <div className="px-5 py-12 text-center text-[12.5px] text-text-muted">{empty}</div>;
  const cell = (c, r) => (c.render ? c.render(r) : r[c.key]);
  const [head, ...rest] = columns;
  const highlight = columns.find((c) => c.key === 'profit');
  const body = rest.filter((c) => c !== highlight);
  return (
    <>
      {/* Phones: one card per row */}
      <div className="divide-y divide-border/15 md:hidden">
        {rows.map((r, i) => (
          <div key={r._key ?? i} className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate text-[14px] font-semibold text-text">{cell(head, r)}</span>
              {highlight && <span className="shrink-0 font-mono text-[14px] font-bold">{cell(highlight, r)}</span>}
            </div>
            <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {body.map((c) => (
                <div key={c.key} className="min-w-0">
                  <dt className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-text-muted/70">{c.label}</dt>
                  <dd className={`mt-0.5 truncate text-[12.5px] text-text ${c.mono ? 'font-mono' : ''}`}>{cell(c, r)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {/* Tablet and desktop: full table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-border/20">
              {columns.map((c) => (
                <th key={c.key} className={`px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-text-muted ${c.align === 'right' ? 'text-right' : ''}`}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r._key ?? i} className="border-b border-border/10 last:border-0 hover:bg-text/[0.02]">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-2.5 text-[12.5px] text-text ${c.mono ? 'font-mono' : ''} ${c.align === 'right' ? 'text-right' : ''}`}>
                    {cell(c, r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {footer}
        </table>
      </div>
    </>
  );
}

function Toolbar({ children }) {
  return <div className="flex flex-wrap items-center gap-2 px-4 py-3 md:px-5 border-b border-border/15">{children}</div>;
}

const selectCls = 'h-8 rounded-[8px] border border-border/30 bg-bg px-2.5 text-[12px] text-text outline-none focus:border-brand/40 cursor-pointer';
const btnCls = 'inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-border/30 bg-surface-elevated px-3 text-[12px] font-semibold text-text-muted hover:text-text transition-colors cursor-pointer disabled:opacity-40';

/* ─── Tab: accounts ───────────────────────────────────────── */
function AccountsTab({ accounts, loading, error }) {
  const real = accounts.filter((a) => a.accountType !== 'DEMO');
  const sum = (k) => real.reduce((s, a) => s + num(a[k]), 0);

  if (loading) return <Card><div className="py-10 text-center text-[12.5px] text-text-muted">Loading your accounts…</div></Card>;
  if (error) return <Card><div className="py-10 text-center text-[12.5px] text-negative">{error}</div></Card>;
  if (!accounts.length) {
    return <Card><div className="py-10 text-center text-[12.5px] text-text-muted">You don't have an MT5 account yet. Open one from the MT5 Accounts page.</div></Card>;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Balance" value={money(sum('balance'))} sub="live accounts" Icon={Wallet} />
        <Stat label="Equity" value={money(sum('equity'))} sub="balance + floating" Icon={BarChart3} />
        <Stat label="Floating P/L" value={money(sum('floating'), true)} color={plColor(sum('floating'))} sub="open positions" Icon={sum('floating') >= 0 ? TrendingUp : TrendingDown} />
        <Stat label="Free margin" value={money(sum('marginFree'))} sub={`${real.length} live account${real.length === 1 ? '' : 's'}`} Icon={Activity} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {accounts.map((a) => {
          const demo = a.accountType === 'DEMO';
          return (
            <Card key={a.login} className="!p-0">
              <div className="flex items-center justify-between gap-3 border-b border-border/15 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[16px] font-bold text-text">#{a.login}</span>
                    <span
                      className="rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-black tracking-wider"
                      style={{ color: demo ? 'var(--warning)' : 'var(--positive)', background: `color-mix(in srgb, ${demo ? 'var(--warning)' : 'var(--positive)'} 12%, transparent)` }}
                    >
                      {demo ? 'DEMO' : 'LIVE'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-text-muted">{a.groupName || '—'}{a.leverage ? ` · ${formatLeverage(a.leverage)}` : ''}</p>
                </div>
                <span className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${a.isLive ? 'bg-positive animate-pulse' : 'bg-text-muted/40'}`} />
                  {a.isLive ? 'Live' : 'Last known'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 py-4 sm:grid-cols-3">
                {[
                  ['Balance', money(a.balance)],
                  ['Equity', money(a.equity)],
                  ['Floating P/L', money(a.floating, true), plColor(a.floating)],
                  ['Margin', money(a.margin)],
                  ['Free margin', money(a.marginFree)],
                  ['Margin level', a.margin > 0 ? `${num(a.marginLevel).toFixed(0)}%` : '—'],
                  ['Credit', money(a.credit)],
                ].map(([label, value, color]) => (
                  <div key={label}>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-text-muted/70">{label}</span>
                    <span className="font-mono text-[14px] font-semibold" style={{ color: color || 'var(--text)' }}>{value}</span>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Tab: open positions (live over the socket) ──────────── */
function PositionsTab({ login, accountsReady }) {
  const { positions, feedConnected, ready } = useLiveMt5Positions();
  const rows = useMemo(
    () => positions
      .filter((p) => !login || String(p.login) === String(login))
      .sort((a, b) => Number(b.positionId) - Number(a.positionId))
      .map((p) => ({ ...p, _key: p.positionId })),
    [positions, login],
  );
  const total = rows.reduce((s, p) => s + num(p.profit), 0);

  const columns = [
    { key: 'symbol', label: 'Symbol', render: (r) => <span className="font-semibold">{r.symbol}</span> },
    { key: 'login', label: 'Account', mono: true, render: (r) => `#${r.login}` },
    { key: 'side', label: 'Type', render: (r) => <SideBadge side={r.side} /> },
    { key: 'lots', label: 'Lots', mono: true, align: 'right', render: (r) => num(r.lots).toFixed(2) },
    { key: 'priceOpen', label: 'Open price', mono: true, align: 'right' },
    { key: 'priceCurrent', label: 'Current', mono: true, align: 'right' },
    { key: 'stopLoss', label: 'S/L', mono: true, align: 'right', render: (r) => dash(r.stopLoss) },
    { key: 'takeProfit', label: 'T/P', mono: true, align: 'right', render: (r) => dash(r.takeProfit) },
    { key: 'profit', label: 'Profit', mono: true, align: 'right', render: (r) => <span style={{ color: plColor(r.profit) }}>{money(r.profit, true)}</span> },
    { key: 'time', label: 'Opened', render: (r) => when(r.time) },
  ];

  return (
    <Card className="!p-0">
      <Toolbar>
        <span className="flex items-center gap-1.5 text-[11.5px] text-text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${feedConnected === false ? 'bg-negative' : 'bg-positive animate-pulse'}`} />
          {feedConnected === false ? 'Live feed disconnected' : 'Updating live'}
        </span>
        <span className="ml-auto text-[12px] text-text-muted">
          {rows.length} open · Floating <b className="font-mono" style={{ color: plColor(total) }}>{money(total, true)}</b>
        </span>
      </Toolbar>
      <DataTable
        columns={columns}
        rows={rows}
        loading={!ready && !accountsReady}
        empty="You have no open positions."
      />
    </Card>
  );
}

/* ─── Tabs backed by the REST API ─────────────────────────── */
function useRemote(loader, key, { poll } = {}) {
  const [state, setState] = useState({ data: [], loading: true, error: '' });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    const run = async (silent) => {
      if (!silent) setState((s) => ({ ...s, loading: true, error: '' }));
      try {
        const data = await loader();
        if (alive) setState({ data, loading: false, error: '' });
      } catch (err) {
        if (alive) setState({ data: [], loading: false, error: err.message || 'Could not load data from MT5.' });
      }
    };
    run(false);
    const t = poll ? setInterval(() => run(true), poll) : null;
    return () => { alive = false; if (t) clearInterval(t); };
    // `key` stands for everything the loader depends on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, poll, tick]);

  return { ...state, reload: () => setTick((n) => n + 1) };
}

function PendingTab({ login }) {
  const { data, loading, error, reload } = useRemote(() => clientTradingService.pendingOrders(login), `pending|${login}`, { poll: 15000 });
  const columns = [
    { key: 'orderId', label: 'Order', mono: true },
    { key: 'login', label: 'Account', mono: true, render: (r) => `#${r.login}` },
    { key: 'symbol', label: 'Symbol', render: (r) => <span className="font-semibold">{r.symbol}</span> },
    { key: 'type', label: 'Type' },
    { key: 'lots', label: 'Lots', mono: true, align: 'right', render: (r) => num(r.lots).toFixed(2) },
    { key: 'price', label: 'Price', mono: true, align: 'right', render: (r) => dash(r.price) },
    { key: 'sl', label: 'S/L', mono: true, align: 'right', render: (r) => dash(r.sl) },
    { key: 'tp', label: 'T/P', mono: true, align: 'right', render: (r) => dash(r.tp) },
    { key: 'time', label: 'Placed', render: (r) => when(r.time) },
  ];
  return (
    <Card className="!p-0">
      <Toolbar>
        <span className="text-[11.5px] text-text-muted">Refreshes every 15 seconds</span>
        <button type="button" onClick={reload} className={`${btnCls} ml-auto`}><RefreshCw size={12} /> Refresh</button>
      </Toolbar>
      <DataTable columns={columns} rows={data.map((r, i) => ({ ...r, _key: r.orderId || i }))} loading={loading} error={error} empty="You have no pending orders." />
    </Card>
  );
}

function RangeBar({ range, setRange, onRefresh, onExport, canExport }) {
  return (
    <Toolbar>
      <select value={range} onChange={(e) => setRange(e.target.value)} className={selectCls}>
        {RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </select>
      <button type="button" onClick={onRefresh} className={`${btnCls} ml-auto`}><RefreshCw size={12} /> Refresh</button>
      <button type="button" onClick={onExport} disabled={!canExport} className={btnCls}><Download size={12} /> Export CSV</button>
    </Toolbar>
  );
}

function OrdersTab({ login }) {
  const [range, setRange] = useState('30');
  const { data, loading, error, reload } = useRemote(
    () => clientTradingService.orderHistory({ from: daysAgo(Number(range)), to: ymd(new Date()), login }),
    `orders|${login}|${range}`,
  );
  const columns = [
    { key: 'time', label: 'Time', render: (r) => when(r.time) },
    { key: 'orderId', label: 'Order', mono: true },
    { key: 'positionId', label: 'Position', mono: true },
    { key: 'login', label: 'Account', mono: true, render: (r) => `#${r.login}` },
    { key: 'symbol', label: 'Symbol', render: (r) => <span className="font-semibold">{r.symbol}</span> },
    { key: 'side', label: 'Type', render: (r) => <SideBadge side={r.side} /> },
    { key: 'direction', label: 'Action', render: (r) => (r.direction === 'OPEN' ? 'Open' : 'Close') },
    { key: 'lots', label: 'Lots', mono: true, align: 'right', render: (r) => num(r.lots).toFixed(2) },
    { key: 'price', label: 'Price', mono: true, align: 'right', render: (r) => dash(r.price) },
    { key: 'source', label: 'Source' },
  ];
  return (
    <Card className="!p-0">
      <RangeBar
        range={range} setRange={setRange} onRefresh={reload} canExport={data.length > 0}
        onExport={() => exportRows(data.map((r) => ({ time: r.time, order: r.orderId, position: r.positionId, account: r.login, symbol: r.symbol, type: r.side, action: r.direction, lots: r.lots, price: r.price, source: r.source })), 'order-history.csv')}
      />
      <DataTable columns={columns} rows={data.map((r) => ({ ...r, _key: r.orderId }))} loading={loading} error={error} empty="No orders in this period." />
    </Card>
  );
}

/** P/L in USD when the server could convert it, otherwise in the symbol's own currency. */
function pnlOf(t) {
  if (t.profitUsd !== null && t.profitUsd !== undefined) return { text: money(t.profitUsd, true), value: num(t.profitUsd), usd: true };
  if (t.profit !== null && t.profit !== undefined) {
    const v = num(t.profit);
    return { text: `${v >= 0 ? '+' : '-'}${Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${t.profitCurrency || ''}`.trim(), value: v, usd: false };
  }
  return { text: '—', value: 0, usd: false };
}

function HistoryTab({ login }) {
  const [range, setRange] = useState('30');
  const { data, loading, error, reload } = useRemote(
    () => clientTradingService.tradeHistory({ from: daysAgo(Number(range)), to: ymd(new Date()), login }),
    `history|${login}|${range}`,
  );

  const stats = useMemo(() => {
    const usdTrades = data.filter((t) => t.profitUsd !== null && t.profitUsd !== undefined);
    const net = usdTrades.reduce((s, t) => s + num(t.profitUsd), 0);
    const wins = usdTrades.filter((t) => num(t.profitUsd) > 0).length;
    return {
      count: data.length,
      net,
      winRate: usdTrades.length ? Math.round((wins / usdTrades.length) * 100) : null,
      best: usdTrades.reduce((m, t) => Math.max(m, num(t.profitUsd)), 0),
      worst: usdTrades.reduce((m, t) => Math.min(m, num(t.profitUsd)), 0),
      nonUsd: data.length - usdTrades.length,
    };
  }, [data]);

  const columns = [
    { key: 'closeTime', label: 'Closed', render: (r) => when(r.closeTime) },
    { key: 'positionId', label: 'Position', mono: true },
    { key: 'login', label: 'Account', mono: true, render: (r) => `#${r.login}` },
    { key: 'symbol', label: 'Symbol', render: (r) => <span className="font-semibold">{r.symbol}</span> },
    { key: 'side', label: 'Type', render: (r) => <SideBadge side={r.side} /> },
    { key: 'lots', label: 'Lots', mono: true, align: 'right', render: (r) => num(r.lots).toFixed(2) },
    { key: 'openPrice', label: 'Open', mono: true, align: 'right' },
    { key: 'closePrice', label: 'Close', mono: true, align: 'right' },
    { key: 'openTime', label: 'Opened', render: (r) => when(r.openTime) },
    { key: 'pnl', label: 'Profit', mono: true, align: 'right', render: (r) => { const p = pnlOf(r); return <span style={{ color: plColor(p.value) }}>{p.text}</span>; } },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Closed trades" value={stats.count} sub={RANGES.find((r) => r.id === range)?.label} Icon={History} />
        <Stat label="Net profit" value={money(stats.net, true)} color={plColor(stats.net)} sub="USD-quoted trades" Icon={stats.net >= 0 ? TrendingUp : TrendingDown} />
        <Stat label="Win rate" value={stats.winRate === null ? '—' : `${stats.winRate}%`} sub="profitable trades" Icon={BarChart3} />
        <Stat label="Best / worst" value={`${money(stats.best, true)}`} sub={`worst ${money(stats.worst, true)}`} color="var(--positive)" Icon={Activity} />
      </div>
      <Card className="!p-0">
        <RangeBar
          range={range} setRange={setRange} onRefresh={reload} canExport={data.length > 0}
          onExport={() => exportRows(data.map((r) => ({ closed: r.closeTime, opened: r.openTime, position: r.positionId, account: r.login, symbol: r.symbol, type: r.side, lots: r.lots, open_price: r.openPrice, close_price: r.closePrice, profit: pnlOf(r).text })), 'trade-history.csv')}
        />
        <DataTable columns={columns} rows={data.map((r) => ({ ...r, _key: r.positionId }))} loading={loading} error={error} empty="No closed trades in this period." />
        {stats.nonUsd > 0 && !loading && (
          <p className="border-t border-border/15 px-5 py-2.5 text-[11px] text-text-muted">
            {stats.nonUsd} trade(s) are quoted in another currency and are shown in that currency; they're not included in the USD totals above.
          </p>
        )}
      </Card>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────── */
export function ClientTradingPage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const active = TABS.some((t) => t.id === tab) ? tab : 'overview';

  const [rawAccounts, setRawAccounts] = useState([]);
  const [accLoading, setAccLoading] = useState(true);
  const [accError, setAccError] = useState('');
  const [searchParams] = useSearchParams();
  const [login, setLogin] = useState(searchParams.get('login') || '');
  const { byLogin } = useLiveMt5Accounts();

  useEffect(() => {
    let alive = true;
    clientTradingService.accounts()
      .then((d) => { if (alive) setRawAccounts(d); })
      .catch((e) => { if (alive) setAccError(e.message || 'Could not load your accounts.'); })
      .finally(() => { if (alive) setAccLoading(false); });
    return () => { alive = false; };
  }, []);

  const accounts = useMemo(() => rawAccounts.map((a) => withLive(a, byLogin)), [rawAccounts, byLogin]);

  return (
    <div className="mx-auto w-full max-w-[1200px] animate-fade-up">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border/10 pb-4">
        <div>
          <p className="text-section-eyebrow">Trading</p>
          <h1 className="mt-0.5 font-heading text-[22px] sm:text-[26px] font-semibold leading-tight tracking-[-0.03em] text-text">My Trading</h1>
          <p className="mt-1 hidden text-[12.5px] text-text-muted sm:block">Your MT5 accounts, open positions and history. Read-only: trade in your MT5 terminal.</p>
        </div>
        {accounts.length > 1 && active !== 'overview' && (
          <select value={login} onChange={(e) => setLogin(e.target.value)} className={`${selectCls} w-full sm:w-auto`}>
            <option value="">All accounts</option>
            {accounts.map((a) => <option key={a.login} value={a.login}>#{a.login} · {a.groupName || a.accountType}</option>)}
          </select>
        )}
      </div>

      <div className="mb-5 flex gap-1 overflow-x-auto rounded-[10px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-border/30 bg-surface-elevated p-1">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => navigate(id === 'overview' ? '/client/trading' : `/client/trading/${id}`)}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-[8px] px-3.5 py-2.5 sm:py-2 text-[12.5px] font-semibold transition-colors ${active === id ? 'bg-brand text-text-on-accent' : 'text-text-muted hover:text-text'}`}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {active === 'overview' && <AccountsTab accounts={accounts} loading={accLoading} error={accError} />}
      {active === 'positions' && <PositionsTab login={login} accountsReady={!accLoading} />}
      {active === 'pending' && <PendingTab login={login} />}
      {active === 'orders' && <OrdersTab login={login} />}
      {active === 'history' && <HistoryTab login={login} />}
    </div>
  );
}

export default ClientTradingPage;
