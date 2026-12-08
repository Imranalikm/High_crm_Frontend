import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/overlays/AdminModal';
import { DepositActionDialog } from '../components/DepositActionDialog';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Copy,
  Check,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Flag,
  Clock,
  Shield,
  Hash,
  User,
  FileText,
  Landmark,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { STATUS_CLR } from '@/config/constants/finance/mockData';
import { MethodBadge } from '../components/FinanceComponents';
import { adminFinanceApi } from '../services/finance.api';
import { getUploadUrl } from '@/utils/uploadUrl';
import { getInitials } from '@/shared/utils/initials';

/* ─────────────────────────────────────────────────────────
   AUDIT TRAIL
───────────────────────────────────────────────────────── */
function AuditTrail({ entries }) {
  return (
    <div className="relative space-y-0">
      {entries.map((e, i) => (
        <div key={i} className="relative flex gap-3.5 pb-4 last:pb-0">
          {i < entries.length - 1 && (
            <div className="absolute left-[5px] top-[18px] bottom-0 w-px bg-border/12" />
          )}
          <div
            className="relative z-10 mt-[5px] flex-shrink-0 w-[11px] h-[11px] rounded-full bg-brand/15 border border-brand/35"
            style={{ boxShadow: '0 0 0 3px var(--bg)' }}
          />
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold text-text leading-tight">{e.action}</p>
            <p className="text-[11px] font-mono text-text-muted/70 mt-0.5">
              {e.by}&nbsp;·&nbsp;{e.ts}
            </p>
            {e.note && (
              <p className="mt-1.5 text-[12.5px] text-text-muted/80 leading-relaxed bg-bg/60 border border-border/10 rounded-[7px] px-2.5 py-1.5">
                {e.note}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   FIELD ROW (label + value box)
───────────────────────────────────────────────────────── */
function Field({ label, value, mono = false, accent, copyable = false }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-1">
      <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-text-muted/70 select-none">
        {label}
      </span>
      <div
        className={`relative group flex h-9 items-center rounded-[8px] border border-border/12 bg-bg/50 px-3 text-[12.5px] ${mono ? 'font-mono' : 'font-medium'} ${copyable ? 'pr-9' : ''}`}
        style={{ color: accent ?? 'var(--text)' }}
      >
        <span className="truncate">{value || <span className="opacity-20">—</span>}</span>
        {copyable && value && (
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(String(value));
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            }}
            className="absolute right-2 flex h-5 w-5 items-center justify-center rounded-[5px] opacity-0 group-hover:opacity-100 text-text-muted/30 hover:text-brand hover:bg-brand/10 transition-all cursor-pointer"
          >
            {copied ? <Check size={9} /> : <Copy size={9} />}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   PAID INTO (company account the client chose on the deposit page)
───────────────────────────────────────────────────────── */
const PAYMENT_TYPE_NAMES = { bank: 'Bank Transfer', upi: 'UPI', usdt: 'USDT' };
const REGION_NAMES = { IN: 'India', INTL: 'International' };

// Label/value rows from the snapshot stored on the deposit
function paymentAccountFields(snap) {
  if (snap.type === 'bank') return snap.fields || [];
  if (snap.type === 'upi') {
    return [
      { label: 'UPI ID', value: snap.upiId },
      { label: 'Payee Name', value: snap.payeeName },
    ].filter((f) => f.value);
  }
  return [
    { label: 'Network', value: snap.networkLabel || snap.network },
    { label: 'Wallet Address', value: snap.walletAddress },
  ].filter((f) => f.value);
}

function PaidIntoSection({ snapshot }) {
  return (
    <div className="rounded-[13px] border border-border/18 bg-surface-elevated shadow-card-subtle p-5">
      <SectionHead
        icon={Landmark}
        title="Paid Into"
        right={snapshot && (
          <span className="text-[10.5px] text-text-muted/50">As shown to the client at deposit time</span>
        )}
      />
      {!snapshot ? (
        <p className="text-[12px] text-text-muted/70">
          No account was recorded for this deposit. It was made before payment accounts were tracked.
        </p>
      ) : (
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold text-text">{snapshot.label}</span>
              <span className="rounded-[5px] border border-border/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-text-muted/70">
                {PAYMENT_TYPE_NAMES[snapshot.type] || snapshot.type}
              </span>
              {snapshot.region && (
                <span className="rounded-[5px] border border-border/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-text-muted/70">
                  {REGION_NAMES[snapshot.region] || snapshot.region}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {paymentAccountFields(snapshot).map((f) => (
                <Field key={f.label} label={f.label} value={f.value} mono copyable />
              ))}
            </div>
          </div>
          {snapshot.qrImage && (
            <a href={getUploadUrl(snapshot.qrImage)} target="_blank" rel="noopener noreferrer" className="shrink-0 self-start">
              <div className="rounded-[9px] bg-white p-2">
                <img src={getUploadUrl(snapshot.qrImage)} alt="QR code shown to the client" className="h-28 w-28 object-contain" />
              </div>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION HEADER
───────────────────────────────────────────────────────── */
function SectionHead({ icon, title, right }) {
  const IconComponent = icon;
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-[6px] bg-brand/8 border border-brand/15 flex items-center justify-center shrink-0">
          <IconComponent size={12} className="text-brand" />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted/70">
          {title}
        </span>
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   EDIT DIALOG
   pending/flagged: amount, method and transaction ID can change; every status: notes
───────────────────────────────────────────────────────── */
const EDIT_METHODS = [
  { value: 'bank', label: 'Bank Wire' },
  { value: 'upi', label: 'UPI' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'cash', label: 'Cash' },
];

// Mounted only while open (the parent keys it), so the form starts from the current deposit each time
function EditDepositDialog({ deposit, busy, onClose, onSave }) {
  const isInr = deposit.currency === 'INR';
  const editable = ['pending', 'flagged'].includes(deposit.status);
  const [form, setForm] = useState(() => ({
    amount: isInr ? String(parseFloat(deposit.originalAmount)) : String(parseFloat(deposit.amount)),
    type: deposit.type || 'bank',
    transactionId: deposit.transactionId || '',
    note: deposit.note || '',
    comment: deposit.comment || '',
  }));

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const usdPreview = isInr && Number(form.amount) > 0
    ? (Math.round((Number(form.amount) / Number(deposit.exchangeRate)) * 100) / 100).toFixed(2)
    : null;

  const initialAmount = isInr ? String(parseFloat(deposit.originalAmount)) : String(parseFloat(deposit.amount));
  const submit = () => {
    // Send only what changed, so untouched fields are not rewritten (or logged)
    const payload = {};
    if (editable) {
      if (Number(form.amount) !== Number(initialAmount)) payload.amount = Number(form.amount);
      if (form.type !== (deposit.type || 'bank')) payload.type = form.type;
      if (form.transactionId !== (deposit.transactionId || '')) payload.transactionId = form.transactionId;
    }
    if (form.note !== (deposit.note || '')) payload.note = form.note;
    if (form.comment !== (deposit.comment || '')) payload.comment = form.comment;
    if (Object.keys(payload).length === 0) { onClose(); return; }
    onSave(payload);
  };

  const inputCls = 'w-full h-10 px-3 rounded-[8px] border border-border/20 bg-bg text-[13px] text-text outline-none focus:border-brand/40';
  const labelCls = 'text-[11px] font-bold uppercase tracking-wider text-text-muted/70';

  return (
    <AdminModal
      open
      title={`Edit deposit #${deposit.id}`}
      subtitle={editable ? 'Nothing has been credited yet, so the amount can still change' : 'Only the notes can change once a deposit is decided'}
      actionLabel="Deposit Review"
      onClose={onClose}
      maxWidth="max-w-[560px]"
      footer={(
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
        </div>
      )}
    >
      <div className="flex flex-col gap-4">
        {!editable && deposit.status === 'approved' && (
          <p className="rounded-[8px] border border-border/20 bg-bg/50 px-3 py-2 text-[12px] text-text-muted">
            To change the amount of an approved deposit, revert the approval and create a new deposit.
          </p>
        )}
        {editable && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>{isInr ? 'Amount paid (INR)' : 'Amount (USD)'}</label>
              <input type="number" min="0" step="0.01" value={form.amount ?? ''} onChange={set('amount')} className={`${inputCls} font-mono`} />
              {isInr && (
                <span className="text-[11px] text-text-muted/70">
                  Locked rate ₹{parseFloat(deposit.exchangeRate)} per $1 → credits ${usdPreview ?? '0.00'}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Method</label>
              <select value={form.type ?? 'bank'} onChange={set('type')} className={inputCls}>
                {EDIT_METHODS.filter((m) => !isInr || ['bank', 'upi'].includes(m.value)).map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Transaction ID / reference</label>
              <input type="text" value={form.transactionId ?? ''} onChange={set('transactionId')} className={inputCls} />
            </div>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Note (visible to the client)</label>
          <input type="text" value={form.note ?? ''} onChange={set('note')} className={inputCls} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Internal comment (admin only)</label>
          <textarea value={form.comment ?? ''} onChange={set('comment')} rows={3} className="w-full resize-none p-3 rounded-[8px] border border-border/20 bg-bg text-[13px] text-text outline-none focus:border-brand/40" />
        </div>
      </div>
    </AdminModal>
  );
}

/* ─────────────────────────────────────────────────────────
   History entries from the server audit log
───────────────────────────────────────────────────────── */
const ACTION_LABELS = {
  created: 'Deposit created',
  approved: 'Approved and credited to MT5',
  rejected: 'Rejected',
  flagged: 'Flagged for review',
  edited: 'Edited',
  reverted: 'Approval reverted, amount withdrawn from MT5',
};

const FIELD_LABELS = { amount: 'Amount', originalAmount: 'INR amount', type: 'Method', transactionId: 'Reference', note: 'Note', comment: 'Comment' };

function toAuditEntries(logs = []) {
  return logs.map((l) => {
    const changes = l.action === 'edited' && l.details
      ? Object.entries(l.details).map(([k, v]) => `${FIELD_LABELS[k] || k}: ${v.from ?? '—'} → ${v.to ?? '—'}`).join(' · ')
      : '';
    return {
      action: ACTION_LABELS[l.action] || l.action,
      by: l.actor?.name || 'System',
      ts: new Date(l.createdAt).toLocaleString(),
      note: [l.note, changes].filter(Boolean).join(' — '),
    };
  });
}

/* ═══════════════════════════════════════════════════════════
   DEPOSIT DETAIL PAGE
═══════════════════════════════════════════════════════════ */
const DIALOGS = {
  approve: { title: 'Approve this deposit?', confirm: 'Approve', variant: 'primary', reason: false },
  reject: { title: 'Reject this deposit?', confirm: 'Reject', variant: 'danger', reason: true },
  flag: { title: 'Flag this deposit for review?', confirm: 'Flag', variant: 'danger', reason: true },
  revert: { title: 'Revert this approved deposit?', confirm: 'Revert approval', variant: 'danger', reason: true, required: true },
};

export function DepositDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dep, setDep] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [toastError, setToastError] = useState(false);
  const [dialog, setDialog] = useState(null); // 'approve' | 'reject' | 'flag' | 'revert'
  const [editOpen, setEditOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const toast = (msg, isError = false) => {
    setToastError(isError);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), isError ? 5000 : 3000);
  };

  const load = async () => {
    try {
      setDep(await adminFinanceApi.getDepositById(id));
    } catch {
      toast('Failed to load deposit', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (fn, okMsg, after) => {
    setBusy(true);
    try {
      await fn();
      toast(okMsg);
      after?.();
      await load();
    } catch (err) {
      toast(`Failed: ${err.message}`, true);
    } finally {
      setBusy(false);
    }
  };

  const handleDialogConfirm = (reason) => {
    const calls = {
      approve: () => adminFinanceApi.approveDeposit(id),
      reject: () => adminFinanceApi.rejectDeposit(id, reason),
      flag: () => adminFinanceApi.flagDeposit(id, reason),
      revert: () => adminFinanceApi.revertDeposit(id, reason),
    };
    const done = { approve: 'Deposit approved and credited', reject: 'Deposit rejected', flag: 'Deposit flagged', revert: 'Approval reverted' };
    const type = dialog;
    return run(calls[type], done[type], () => setDialog(null));
  };

  const handleSave = (payload) => run(() => adminFinanceApi.updateDeposit(id, payload), 'Deposit updated', () => setEditOpen(false));

  const record = useMemo(() => {
    if (!dep) return null;
    const isInr = dep.currency === 'INR' && dep.originalAmount;
    return {
      id: dep.id,
      amount: `$${parseFloat(dep.amount).toFixed(2)}`,
      inrAmount: isInr ? `₹${parseFloat(dep.originalAmount).toLocaleString('en-IN')}` : null,
      rate: isInr ? `₹${parseFloat(dep.exchangeRate)} per $1` : null,
      status: dep.status?.toUpperCase(),
      method: (dep.type || 'Unknown').toUpperCase(),
      created: new Date(dep.createdAt).toLocaleString(),
      ref: dep.transactionId || dep.mt5DealId || 'N/A',
      reviewer: dep.reviewerName || (dep.status === 'pending' ? 'Not reviewed yet' : '—'),
      account: dep.accountId,
      group: dep.mt5Account?.groupName,
      note: dep.note,
      comment: dep.comment,
      revertReason: dep.revertReason,
      reverter: dep.reverterName,
      revertedAt: dep.revertedAt ? new Date(dep.revertedAt).toLocaleString() : null,
      proofUrl: getUploadUrl(dep.depositProof),
      paymentAccount: dep.paymentMethodSnapshot || null,
      // Client deposits by bank/UPI/USDT are paid into a company account; admin credits are not
      paidByClient: dep.role !== 'admin' && ['bank', 'upi', 'crypto'].includes(dep.type),
      addedBy: dep.role === 'admin' ? `Admin${dep.creator?.name ? ` (${dep.creator.name})` : ''}` : 'Client',
      user: { name: dep.recipient?.name || 'Unknown', uid: `U-${dep.createdFor}`, email: dep.recipient?.email },
    };
  }, [dep]);

  const audit = useMemo(() => toAuditEntries(dep?.auditLogs), [dep]);

  const statusKey = record?.status;
  const statusColor = STATUS_CLR[statusKey] || 'var(--text-muted)';
  const avatarHue = ((parseInt(String(record?.id || '').replace(/\D/g, ''), 10) || 44) * 37) % 360;
  const userInitials = record?.user?.name ? getInitials(record.user.name) : 'U';
  const canDecide = statusKey === 'PENDING' || statusKey === 'FLAGGED';
  const dlg = dialog ? DIALOGS[dialog] : null;

  const describe = () => {
    if (!record || !dialog) return '';
    const who = record.user?.name;
    const paid = record.inrAmount ? ` (client paid ${record.inrAmount} at ${record.rate})` : '';
    if (dialog === 'approve') return `${record.amount}${paid} will be credited to ${who}'s MT5 account ${record.account}.`;
    if (dialog === 'reject') return `The ${record.amount} deposit from ${who} will be rejected. Nothing is credited.`;
    if (dialog === 'flag') return `The ${record.amount} deposit from ${who} will be held for review.`;
    return `${record.amount} will be withdrawn from ${who}'s MT5 account ${record.account} and this deposit will be marked reverted. This fails if the account no longer has that much balance.`;
  };

  return (
    <PageShell>
      {loading && (
        <div className="flex items-center justify-center p-20 text-text-muted">Loading deposit...</div>
      )}
      {!loading && !record && (
        <div className="flex items-center justify-center p-20 text-text-muted">Deposit not found.</div>
      )}
      {!loading && record && (
        <>
      {/* Portaled to <body> so it escapes <main>'s stacking context and sits above the navbar */}
      {toastMsg && createPortal(
        <div className={`fixed top-6 right-6 z-[9999] flex items-center gap-2.5 bg-surface-elevated border ${toastError ? 'border-negative/40' : 'border-brand/22'} text-text text-[11px] font-bold px-4 py-3 rounded-[9px] shadow-[0_8px_32px_rgba(0,0,0,0.5)] animate-fade-in`}>
          <span className="relative flex h-2 w-2 shrink-0">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${toastError ? 'bg-negative' : 'bg-positive'}`} />
            <span className={`relative inline-flex h-2 w-2 rounded-full ${toastError ? 'bg-negative' : 'bg-positive'}`} />
          </span>
          {toastMsg}
        </div>,
        document.body,
      )}

      <DepositActionDialog
        open={!!dialog}
        title={dlg?.title || ''}
        description={describe()}
        reasonLabel={dialog === 'revert' ? 'Reason for reverting' : 'Reason'}
        reasonRequired={!!dlg?.required}
        showReason={!!dlg?.reason}
        confirmLabel={busy ? 'Processing…' : dlg?.confirm}
        confirmVariant={dlg?.variant}
        busy={busy}
        onClose={() => !busy && setDialog(null)}
        onConfirm={handleDialogConfirm}
      />

      {editOpen && (
        <EditDepositDialog
          key={`${dep.id}-${dep.updatedAt}`}
          deposit={dep}
          busy={busy}
          onClose={() => !busy && setEditOpen(false)}
          onSave={handleSave}
        />
      )}

      <div className="space-y-5 animate-fade-up">

        {/* ── Breadcrumb ── */}
        <div className="flex items-center gap-2 select-none">
          <button
            type="button"
            onClick={() => navigate('/admin/finance/deposits')}
            className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-border/18 bg-surface-elevated text-text-muted hover:text-text hover:border-border/30 transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft size={12} />
          </button>
          <span className="text-[11px] text-text-muted/35 font-medium">Finance</span>
          <ChevronRight size={11} className="text-text-muted/25" />
          <button
            type="button"
            onClick={() => navigate('/admin/finance/deposits')}
            className="text-[11px] text-text-muted/35 font-medium hover:text-text-muted/65 transition-colors"
          >
            Deposits
          </button>
          <ChevronRight size={11} className="text-text-muted/25" />
          <span className="text-[11px] font-mono font-semibold text-brand">#{record.id}</span>
        </div>

        {/* ════════════ HERO CARD ════════════ */}
        <div className="rounded-[15px] border border-border/20 bg-surface-elevated shadow-card-subtle overflow-hidden">
          <div
            className="h-[2.5px] w-full"
            style={{ background: `linear-gradient(90deg, ${statusColor}, color-mix(in srgb, ${statusColor} 40%, transparent) 60%, transparent)` }}
          />

          <div className="p-6">
            <div className="flex items-start justify-between gap-6 flex-wrap">

              <div className="flex items-start gap-4 min-w-0">
                <div
                  className="w-12 h-12 rounded-[12px] flex items-center justify-center font-semibold text-[16px] select-none shrink-0"
                  style={{
                    background: `linear-gradient(135deg, hsl(${avatarHue},38%,20%), hsl(${avatarHue + 60},38%,13%))`,
                    color: `hsl(${avatarHue},85%,68%)`,
                    border: `1px solid color-mix(in srgb, hsl(${avatarHue},85%,68%) 22%, transparent)`,
                  }}
                >
                  {userInitials}
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-text-muted/70 mb-1.5 leading-none">
                    Deposit Details
                  </p>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-[26px] font-mono font-semibold tracking-[-0.03em] text-text leading-none">
                      Deposit #{record.id}
                    </h1>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.05em] border leading-none"
                      style={{
                        color: statusColor,
                        borderColor: `color-mix(in srgb, ${statusColor} 28%, transparent)`,
                        background: `color-mix(in srgb, ${statusColor} 9%, transparent)`,
                      }}
                    >
                      {record.status}
                    </span>
                    <MethodBadge value={record.method} />
                  </div>
                  <p className="text-[12.5px] text-text-muted/60 font-medium mt-2">
                    {record.user?.name}
                    <span className="font-mono text-text-muted/40 ml-2 text-[11.5px]">{record.user?.uid}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 shrink-0">
                <div className="text-right">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-text-muted/70 mb-1.5">
                    {statusKey === 'APPROVED' ? 'Credited (USD)' : 'Amount (USD)'}
                  </span>
                  <span className="text-[34px] font-mono font-semibold tracking-[-0.02em] text-positive leading-none tabular-nums">
                    {record.amount}
                  </span>
                  {record.inrAmount && (
                    <span className="block text-[12px] font-mono text-text-muted/70 mt-1.5">
                      client paid {record.inrAmount} @ {record.rate}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {canDecide && (
                    <button
                      type="button"
                      onClick={() => setDialog('approve')}
                      className="flex items-center gap-1.5 h-8 px-3.5 rounded-[8px] text-[11px] font-bold uppercase tracking-wider bg-positive text-bg hover:brightness-110 active:scale-[0.97] transition-all cursor-pointer shrink-0"
                    >
                      <CheckCircle2 size={12} /> Approve
                    </button>
                  )}
                  {canDecide && (
                    <button
                      type="button"
                      onClick={() => setDialog('reject')}
                      className="flex items-center gap-1.5 h-8 px-3.5 rounded-[8px] text-[11px] font-bold uppercase tracking-wider bg-negative text-bg hover:brightness-110 active:scale-[0.97] transition-all cursor-pointer shrink-0"
                    >
                      <XCircle size={12} /> Reject
                    </button>
                  )}
                  {statusKey === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => setDialog('flag')}
                      className="flex items-center gap-1.5 h-8 px-3.5 rounded-[8px] text-[11px] font-bold uppercase tracking-wider bg-warning text-bg hover:brightness-110 active:scale-[0.97] transition-all cursor-pointer shrink-0"
                    >
                      <Flag size={12} /> Flag
                    </button>
                  )}
                  {statusKey === 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => setDialog('revert')}
                      className="flex items-center gap-1.5 h-8 px-3.5 rounded-[8px] text-[11px] font-bold uppercase tracking-wider bg-warning text-bg hover:brightness-110 active:scale-[0.97] transition-all cursor-pointer shrink-0"
                    >
                      <RotateCcw size={12} /> Revert approval
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-[8px] text-[10.5px] font-semibold border border-border/18 bg-bg/40 text-text-muted hover:text-text hover:border-border/30 transition-all cursor-pointer"
                  >
                    <Pencil size={11} /> Edit
                  </button>
                </div>
              </div>
            </div>

            {/* Metadata strip */}
            <div className="mt-5 pt-4 border-t border-border/10 flex items-center gap-0 flex-wrap">
              {[
                { label: 'Created', val: record.created, Icon: Clock },
                { label: 'Added by', val: record.addedBy, Icon: User },
                { label: 'Reviewer', val: record.reviewer, Icon: Shield },
                { label: 'MT5', val: `${record.account}${record.group ? ` · ${record.group}` : ''}`, Icon: Hash },
              ].map((chip, i, arr) => (
                <div key={chip.label} className="flex items-center">
                  <div className="flex items-center gap-1.5 px-4 first:pl-0">
                    <chip.Icon size={10} className="text-text-muted/30 shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-text-muted/70">{chip.label}</span>
                    <span className="text-[11px] font-mono text-text-muted/70 ml-0.5">{chip.val}</span>
                  </div>
                  {i < arr.length - 1 && <div className="h-3 w-px bg-border/15 shrink-0" />}
                </div>
              ))}
            </div>
          </div>
        </div>

        {statusKey === 'REVERTED' && (
          <div className="rounded-[12px] border border-warning/25 bg-warning/[0.05] px-4 py-3 text-[12.5px] text-text-muted">
            <span className="font-bold text-warning">Approval reverted</span>
            {record.reverter ? ` by ${record.reverter}` : ''}{record.revertedAt ? ` on ${record.revertedAt}` : ''}.
            {record.revertReason ? ` Reason: ${record.revertReason}` : ''}
          </div>
        )}

        {/* ════════════ BODY ════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          <div className="lg:col-span-8 space-y-5">

            <div className="rounded-[13px] border border-border/18 bg-surface-elevated shadow-card-subtle p-5">
              <SectionHead icon={Hash} title="Details" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <Field label="ID" value={record.id} mono copyable />
                <Field label="Amount (USD)" value={record.amount} mono accent="var(--positive)" />
                <Field label="Status" value={record.status} accent={statusColor} />
                <Field label="Method" value={record.method} />
                {record.inrAmount && <Field label="Client paid (INR)" value={record.inrAmount} mono />}
                {record.rate && <Field label="Locked rate" value={record.rate} mono />}
                <Field label="Time" value={record.created} mono />
                <Field label="Reference" value={record.ref} mono copyable />
                <Field label="Reviewer" value={record.reviewer} />
              </div>
            </div>

            {(record.paymentAccount || record.paidByClient) && (
              <PaidIntoSection snapshot={record.paymentAccount} />
            )}

            <div className="rounded-[13px] border border-border/18 bg-surface-elevated shadow-card-subtle p-5">
              <SectionHead
                icon={FileText}
                title="Payment Proof"
                right={record.proofUrl && (
                  <a
                    href={record.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 h-7 px-3 rounded-[7px] border border-border/20 text-[11px] font-semibold text-text-muted hover:text-text transition-all"
                  >
                    <Download size={11} /> Open
                  </a>
                )}
              />
              {!record.proofUrl ? (
                <p className="text-[12px] text-text-muted/70">No payment proof was uploaded for this deposit.</p>
              ) : /\.pdf($|\?)/i.test(record.proofUrl) ? (
                <iframe src={record.proofUrl} title="Payment proof" className="w-full h-[480px] rounded-[9px] border border-border/12 bg-bg/50" />
              ) : (
                <a href={record.proofUrl} target="_blank" rel="noopener noreferrer">
                  <img
                    src={record.proofUrl}
                    alt="Payment proof"
                    className="max-h-[480px] w-auto mx-auto rounded-[9px] border border-border/12 bg-bg/50 object-contain"
                  />
                </a>
              )}
            </div>

            <div className="rounded-[13px] border border-border/18 bg-surface-elevated shadow-card-subtle p-5">
              <SectionHead icon={User} title="User Details" />
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center font-semibold text-[13px] select-none shrink-0"
                  style={{
                    background: `linear-gradient(135deg, hsl(${avatarHue},38%,20%), hsl(${avatarHue + 60},38%,13%))`,
                    color: `hsl(${avatarHue},85%,68%)`,
                    border: `1px solid color-mix(in srgb, hsl(${avatarHue},85%,68%) 22%, transparent)`,
                  }}
                >
                  {userInitials}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[14.5px] font-semibold text-text leading-tight">{record.user?.name}</h3>
                  <p className="text-[11px] font-mono text-text-muted/70 mt-0.5">
                    {record.user?.uid}&nbsp;·&nbsp;{record.user?.email}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">

            <div className="rounded-[13px] border border-border/18 bg-surface-elevated shadow-card-subtle p-5">
              <SectionHead
                icon={FileText}
                title="Notes"
                right={(
                  <button type="button" onClick={() => setEditOpen(true)} className="text-[11px] font-semibold text-brand hover:underline cursor-pointer">
                    Edit
                  </button>
                )}
              />
              <div className="space-y-3 text-[12px]">
                <div>
                  <span className="block text-[10.5px] font-bold uppercase tracking-wider text-text-muted/60 mb-1">Client note</span>
                  <p className="text-text-muted">{record.note || <span className="opacity-40">None</span>}</p>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold uppercase tracking-wider text-text-muted/60 mb-1">Internal comment</span>
                  <p className="text-text-muted">{record.comment || <span className="opacity-40">None</span>}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[13px] border border-border/18 bg-surface-elevated shadow-card-subtle p-5">
              <SectionHead
                icon={Clock}
                title="History"
                right={
                  <span className="text-[11px] font-mono text-text-muted/70 border border-border/15 px-2 py-0.5 rounded-[5px] bg-bg/30">
                    {audit.length} events
                  </span>
                }
              />
              {audit.length === 0
                ? <p className="text-[12px] text-text-muted/70">No history was recorded for this deposit.</p>
                : <AuditTrail entries={audit} />}
            </div>

          </div>
        </div>
      </div>
      </>
      )}
    </PageShell>
  );
}

export default DepositDetailPage;
