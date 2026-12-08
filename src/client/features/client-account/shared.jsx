import React from 'react';

export function LoadState({ loading, error, onRetry, children }) {
  if (loading) return <div className="rounded-[10px] border border-border/40 bg-surface-elevated py-14 text-center text-[12.5px] text-text-muted">Loading…</div>;
  if (error) {
    return (
      <div className="rounded-[10px] border border-negative/30 bg-negative/[0.04] py-10 text-center">
        <p className="text-[12.5px] text-negative">{error}</p>
        {onRetry && <button type="button" onClick={onRetry} className="mt-3 cursor-pointer text-[12px] font-semibold text-brand hover:underline">Try again</button>}
      </div>
    );
  }
  return children;
}

export function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-text-muted/70">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-text-muted/60">{hint}</span>}
    </label>
  );
}


export function SaveBar({ saving, saved, error, dirty = true, label = 'Save changes' }) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <button
        type="submit"
        disabled={saving || !dirty}
        className="h-10 w-full cursor-pointer rounded-[8px] bg-brand px-5 sm:h-9 sm:w-auto text-[12.5px] font-bold text-text-on-accent transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {saving ? 'Saving…' : label}
      </button>
      {saved && <span className="text-[12.5px] font-semibold text-positive">Saved</span>}
      {error && <span className="text-[12.5px] font-medium text-negative">{error}</span>}
    </div>
  );
}

