import { useEffect, useState } from 'react';

/** Loads once and exposes { data, loading, error, reload, setData }. */
export function useLoad(loader) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const load = () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return loader()
      .then((data) => setState({ data, loading: false, error: '' }))
      .catch((e) => setState({ data: null, loading: false, error: e.message || 'Could not load your data.' }));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);
  return { ...state, reload: load, setData: (data) => setState((s) => ({ ...s, data })) };
}


export const inputCls = 'h-9 w-full rounded-[8px] border border-border/30 bg-bg px-3 text-[12.5px] text-text outline-none placeholder:text-text-muted/30 focus:border-brand/40 disabled:opacity-50';

export const money = (n) => `$${(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
