import { useCallback, useEffect, useState } from 'react';
import { usePwa } from '../pwa/usePwa';

/* eslint-disable no-undef */
const CURRENT = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : null;
const POLL_MS = 3 * 60 * 1000;

/**
 * Detects that a newer build of the app has been deployed.
 * Compares the build id baked into this bundle with /version.json on the server.
 * Also trips when a lazy chunk from the old build is gone (vite:preloadError).
 * Does nothing in `vite dev` (there is no version.json there).
 */
export function useAppUpdate() {
  const [buildChanged, setUpdateReady] = useState(false);
  const { needRefresh } = usePwa();
  const updateReady = buildChanged || needRefresh;

  const check = useCallback(async () => {
    if (!CURRENT) return;
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.build && data.build !== CURRENT) setUpdateReady(true);
    } catch { /* offline or not JSON: try again next time */ }
  }, []);

  useEffect(() => {
    if (!CURRENT) return undefined;
    const timer = setInterval(check, POLL_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    const onPreloadError = () => setUpdateReady(true);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', check);
    window.addEventListener('vite:preloadError', onPreloadError);
    const first = setTimeout(check, 15000);
    return () => {
      clearInterval(timer);
      clearTimeout(first);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', check);
      window.removeEventListener('vite:preloadError', onPreloadError);
    };
  }, [check]);

  return { updateReady, check, dismiss: () => setUpdateReady(false) };
}
