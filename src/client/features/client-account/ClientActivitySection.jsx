import React, { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import { SettingsCard } from '@/features/settings/components/SettingsCard';
import { accountApi } from './accountApi';
import { LoadState } from './shared';
import { useLoad } from './useLoad';

const STATUS_COLOR = {
  approved: 'var(--positive)', completed: 'var(--positive)', pending: 'var(--warning)', flagged: 'var(--warning)',
  rejected: 'var(--negative)', failed: 'var(--negative)', reverted: 'var(--warning)',
};

export function ClientActivitySection() {
  const { data, loading, error, reload } = useLoad(() => accountApi.activity());
  const [category, setCategory] = useState('All');
  const categories = useMemo(() => ['All', ...new Set((data || []).map((e) => e.category))], [data]);
  const rows = (data || []).filter((e) => category === 'All' || e.category === category);

  return (
    <LoadState loading={loading} error={error} onRetry={reload}>
      <SettingsCard
        title="Account activity"
        desc="Deposits, withdrawals, balance changes and identity checks on your account."
        Icon={History}
        action={
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-8 cursor-pointer rounded-[8px] border border-border/30 bg-bg px-2.5 text-[12px] text-text outline-none">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        }
      >
        {rows.length === 0 ? (
          <p className="py-6 text-center text-[12.5px] text-text-muted">No activity yet.</p>
        ) : (
          <div className="divide-y divide-border/15">
            {rows.map((e) => (
              <div key={e.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STATUS_COLOR[e.status] || 'var(--text-muted)' }} />
                    <span className="text-[13px] font-semibold capitalize text-text">{e.title}</span>
                    <span className="rounded-[4px] border border-border/25 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-text-muted">{e.category}</span>
                  </div>
                  {e.detail && <p className="mt-0.5 pl-4 text-[12px] text-text-muted">{e.detail}</p>}
                </div>
                <span className="shrink-0 pl-4 font-mono text-[11px] text-text-muted/70 sm:pl-0">{new Date(e.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
            ))}
          </div>
        )}
      </SettingsCard>
    </LoadState>
  );
}
