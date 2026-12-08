import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

/** Slim notice while the device has no connection. Money data is never served from a cache. */
export function OfflineBar() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-warning/15 px-4 py-2 text-[12px] font-semibold text-warning">
      <WifiOff size={13} /> You're offline. Balances and orders will update when you reconnect.
    </div>
  );
}
