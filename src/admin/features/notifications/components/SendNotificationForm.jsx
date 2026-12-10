import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/Button';
import { ConfirmDialog } from '@/shared/components/overlays/ConfirmDialog';
import { InlineAlert } from '@/shared/components/feedback/InlineAlert';
import { broadcastApi } from '../services/broadcast.api';

const AUDIENCES = [
  ['all', 'All clients'],
  ['users', 'Picked clients'],
  ['group', 'Trading group'],
  ['ib', 'IB'],
];

const field = 'w-full rounded-[10px] border border-border/30 bg-bg/70 px-3 py-2 text-[13px] text-text outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10';
const label = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted/60';

function ClientPicker({ picked, onChange }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      broadcastApi.searchClients(query)
        .then((rows) => { if (active) setResults(rows); })
        .catch(() => { if (active) setResults([]); });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);

  const chosen = new Set(picked.map((c) => c.id));
  const toggle = (client) => onChange(chosen.has(client.id) ? picked.filter((c) => c.id !== client.id) : [...picked, client]);

  return (
    <div>
      <span className={label}>Clients ({picked.length} picked)</span>
      {picked.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {picked.map((c) => (
            <button key={c.id} type="button" onClick={() => toggle(c)} className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/8 px-3 py-1 text-[11px] font-semibold text-primary">
              {c.name} <X size={11} />
            </button>
          ))}
        </div>
      )}
      <input className={field} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" />
      <ul className="mt-2 max-h-48 overflow-y-auto rounded-[10px] border border-border/25">
        {results.length === 0 && <li className="px-3 py-2 text-[12px] text-text-muted">No clients found</li>}
        {results.map((c) => (
          <li key={c.id}>
            <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-[12px] text-text hover:bg-surface-bright">
              <input type="checkbox" checked={chosen.has(c.id)} onChange={() => toggle(c)} />
              <span className="font-semibold">{c.name}</span>
              <span className="text-text-muted">{c.email}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SendNotificationForm({ onSent }) {
  const [audienceType, setAudienceType] = useState('all');
  const [picked, setPicked] = useState([]);
  const [groupId, setGroupId] = useState('');
  const [ibCode, setIbCode] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [options, setOptions] = useState({ groups: [], ibs: [] });
  const [count, setCount] = useState(null); // set while the confirm dialog is open
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    broadcastApi.options().then(setOptions).catch((e) => setError(e.message));
  }, []);

  const audience = {
    audienceType,
    ...(audienceType === 'users' ? { userIds: picked.map((c) => c.id) } : {}),
    ...(audienceType === 'group' ? { groupId: Number(groupId) } : {}),
    ...(audienceType === 'ib' ? { ibCode } : {}),
  };
  const chosen = audienceType === 'all'
    || (audienceType === 'users' && picked.length > 0)
    || (audienceType === 'group' && groupId !== '')
    || (audienceType === 'ib' && ibCode !== '');
  const ready = chosen && title.trim() !== '' && message.trim() !== '';

  const review = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const matched = await broadcastApi.preview(audience);
      if (matched === 0) setError('Nobody matches this audience.');
      else setCount(matched);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    setBusy(true);
    try {
      const res = await broadcastApi.send({ ...audience, title, message });
      setTitle('');
      setMessage('');
      setPicked([]);
      onSent(res.data.recipientCount);
    } catch (err) {
      setError(err.message);
    } finally {
      setCount(null);
      setBusy(false);
    }
  };

  return (
    <Card title="New message" heading="Send a popup to clients">
      <form onSubmit={review} className="flex flex-col gap-4">
        <div>
          <span className={label}>Send to</span>
          <div className="flex flex-wrap gap-2">
            {AUDIENCES.map(([value, text]) => (
              <Button key={value} type="button" size="sm" variant={audienceType === value ? 'primary' : 'secondary'} onClick={() => { setAudienceType(value); setError(''); }}>
                {text}
              </Button>
            ))}
          </div>
        </div>

        {audienceType === 'users' && <ClientPicker picked={picked} onChange={setPicked} />}
        {audienceType === 'group' && (
          <label>
            <span className={label}>Trading group</span>
            <select className={field} value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">Choose a group</option>
              {options.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
        )}
        {audienceType === 'ib' && (
          <label>
            <span className={label}>IB</span>
            <select className={field} value={ibCode} onChange={(e) => setIbCode(e.target.value)}>
              <option value="">Choose an IB</option>
              {options.ibs.map((i) => <option key={i.ibCode} value={i.ibCode}>{i.name ? `${i.name} (${i.ibCode})` : i.ibCode}</option>)}
            </select>
          </label>
        )}

        <label>
          <span className={label}>Title ({title.length}/120)</span>
          <input className={field} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          <span className={label}>Message ({message.length}/1000)</span>
          <textarea className={`${field} min-h-28`} value={message} maxLength={1000} onChange={(e) => setMessage(e.target.value)} />
        </label>

        {error && <InlineAlert tone="danger">{error}</InlineAlert>}
        <div className="flex justify-end">
          <Button type="submit" disabled={!ready || busy}>Send</Button>
        </div>
      </form>

      <ConfirmDialog
        open={count !== null}
        title={`Send to ${count} ${count === 1 ? 'client' : 'clients'}?`}
        description="Clients see this as a popup straight away, or at their next login."
        confirmLabel="Send"
        confirmVariant="primary"
        actionLabel="Notification"
        busy={busy}
        onClose={() => { if (!busy) setCount(null); }}
        onConfirm={send}
      />
    </Card>
  );
}
