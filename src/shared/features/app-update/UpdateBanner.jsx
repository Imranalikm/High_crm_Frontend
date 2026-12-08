import React, { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useAppUpdate } from './useAppUpdate';
import { applyUpdate } from '../pwa/pwa';

/** Floating prompt shown when a new version of the app has been deployed. */
export function UpdateBanner() {
  const { updateReady } = useAppUpdate();
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!updateReady || hidden) return null;

  return (
    <div role="status" className="fixed bottom-24 left-1/2 z-[200] md:bottom-5 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-fade-up">
      <div className="flex items-center gap-3 rounded-2xl border border-brand/30 bg-surface/95 p-3 pl-4 shadow-2xl backdrop-blur-xl">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
          <RefreshCw size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-text">A new version is available</p>
          <p className="text-[11.5px] text-text-muted">Refresh to get the latest improvements.</p>
        </div>
        <button
          onClick={() => { setBusy(true); applyUpdate(); }}
          className="h-9 shrink-0 rounded-xl bg-brand px-4 text-[12.5px] font-semibold text-text-on-accent transition hover:bg-brand-hover"
        >
          {busy ? 'Updating…' : 'Refresh'}
        </button>
        <button onClick={() => setHidden(true)} aria-label="Dismiss" className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
