import React, { useCallback, useEffect, useState } from 'react';
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/Button';
import { ConfirmDialog } from '@/shared/components/overlays/ConfirmDialog';
import { InlineAlert } from '@/shared/components/feedback/InlineAlert';
import { broadcastApi } from '../services/broadcast.api';

const PAGE_SIZE = 20;
const when = (value) => new Date(value).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** `version` changes after a send, which jumps back to the first page and reloads. */
export function BroadcastHistory({ canEdit, version }) {
  const [page, setPage] = useState(1);
  const [seenVersion, setSeenVersion] = useState(version);
  const [result, setResult] = useState({ data: [], total: 0, loaded: false });
  const [error, setError] = useState('');
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  if (version !== seenVersion) {
    setSeenVersion(version);
    setPage(1);
  }

  const load = useCallback(() => broadcastApi.history(page, PAGE_SIZE)
    .then((res) => { setResult({ data: res.data, total: res.total, loaded: true }); setError(''); })
    .catch((e) => { setResult((prev) => ({ ...prev, loaded: true })); setError(e.message); }), [page]);

  useEffect(() => { load(); }, [load, version]);

  const withdraw = async () => {
    setBusy(true);
    try {
      await broadcastApi.withdraw(target.id);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  const pages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  return (
    <Card title="History" heading="Sent messages" actions={<Button size="sm" variant="secondary" onClick={load}>Refresh</Button>}>
      {error && <div className="mb-3"><InlineAlert tone="danger">{error}</InlineAlert></div>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12px]">
          <thead>
            <tr className="border-b border-border/20 text-[10px] uppercase tracking-[0.14em] text-text-muted/60">
              {['Title', 'Sent to', 'Sent by', 'Date', 'Read', ''].map((h) => <th key={h} className="px-2 py-2 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {result.data.map((row) => (
              <tr key={row.id} className="border-b border-border/10 align-top text-text">
                <td className="max-w-[280px] px-2 py-2.5 font-semibold [overflow-wrap:anywhere]" title={row.message}>{row.title}</td>
                <td className="px-2 py-2.5">{row.audienceLabel}</td>
                <td className="px-2 py-2.5">{row.senderName}</td>
                <td className="whitespace-nowrap px-2 py-2.5 text-text-muted">{when(row.sentAt)}</td>
                <td className="whitespace-nowrap px-2 py-2.5">Read {row.readCount} / {row.recipientCount}</td>
                <td className="px-2 py-2.5 text-right">
                  {row.withdrawnAt && <span className="text-text-muted">Withdrawn</span>}
                  {!row.withdrawnAt && canEdit && <Button size="sm" variant="warning" onClick={() => setTarget(row)}>Withdraw</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result.loaded && !error && result.data.length === 0 && <p className="py-4 text-center text-[12px] text-text-muted">Nothing sent yet</p>}
      {pages > 1 && (
        <div className="mt-3 flex items-center justify-end gap-2 text-[12px] text-text-muted">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
      <ConfirmDialog
        open={target !== null}
        title="Withdraw this message?"
        description={`Clients who have not read "${target?.title ?? ''}" will no longer see it. Those who already read it keep it.`}
        confirmLabel="Withdraw"
        actionLabel="Notification"
        busy={busy}
        onClose={() => { if (!busy) setTarget(null); }}
        onConfirm={withdraw}
      />
    </Card>
  );
}
