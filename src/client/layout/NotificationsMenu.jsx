import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Bell, BellOff, CheckCheck, Gift, Monitor, Shield } from 'lucide-react';
import { useClickOutside } from '@/shared/hooks/useClickOutside';
import { markAllNotificationsRead, markNotificationRead, useMyNotifications } from '@/shared/hooks/useMyNotifications';

const META = {
  deposit: { Icon: ArrowDownLeft, color: 'var(--positive)' },
  withdrawal: { Icon: ArrowUpRight, color: 'var(--negative)' },
  balance: { Icon: Gift, color: 'var(--cyan)' },
  kyc: { Icon: Shield, color: 'var(--positive)' },
  account: { Icon: Monitor, color: 'var(--brand)' },
};
const FALLBACK = { Icon: Bell, color: 'var(--warning)' };

function timeAgo(date) {
  const s = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Topbar bell with a dropdown of the client's latest notifications. */
export function NotificationsMenu() {
  const { items, unreadCount, loaded, error } = useMyNotifications();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        aria-label={unreadCount ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        aria-expanded={open}
        title="Notifications"
        onClick={() => setOpen((o) => !o)}
        className={`group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] border transition-all duration-200 ${open ? 'border-primary/25 bg-primary/[0.07] text-text' : 'border-transparent text-text-muted/75 hover:border-border/[0.12] hover:bg-text/[0.04] hover:text-text'}`}
      >
        <Bell size={17} strokeWidth={2} className="transition-transform duration-300 group-hover:[transform:rotate(10deg)]" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-negative px-[3px] text-[8.5px] font-black leading-none text-text-on-accent">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-[100] mt-2 w-[340px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[12px] animate-in fade-in zoom-in-95 slide-in-from-top-1.5 duration-150"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', boxShadow: '0 16px 40px rgba(0,0,0,0.45)' }}
        >
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
            <p className="text-[13px] font-semibold text-text">
              Notifications{unreadCount > 0 && <span className="ml-2 rounded-full bg-brand/15 px-2 py-0.5 text-[10.5px] font-bold text-brand">{unreadCount} new</span>}
            </p>
            {unreadCount > 0 && (
              <button onClick={markAllNotificationsRead} className="flex cursor-pointer items-center gap-1 text-[11.5px] font-semibold text-brand hover:underline">
                <CheckCheck size={12} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {!loaded ? (
              <p className="py-10 text-center text-[12.5px] text-text-muted">Loading…</p>
            ) : error && !items.length ? (
              <p className="py-10 text-center text-[12.5px] text-negative">{error}</p>
            ) : !items.length ? (
              <div className="flex flex-col items-center gap-2 py-10 text-text-muted">
                <BellOff size={22} className="opacity-50" />
                <p className="text-[12.5px]">You're all caught up.</p>
              </div>
            ) : (
              items.map((n) => {
                const { Icon, color } = META[String(n.type || '').toLowerCase()] || FALLBACK;
                return (
                  <button
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition hover:bg-text/[0.04] ${n.isRead ? '' : 'bg-brand/[0.04]'}`}
                    style={{ borderBottom: '1px solid var(--border)' }}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px]" style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
                      <Icon size={13} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className={`text-[12.5px] leading-snug ${n.isRead ? 'font-medium text-text-muted' : 'font-semibold text-text'}`}>{n.title}</span>
                        {!n.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                      </span>
                      {n.message && <span className="mt-0.5 line-clamp-2 block text-[11.5px] text-text-muted [overflow-wrap:anywhere]">{n.message}</span>}
                      <span className="mt-1 block text-[10.5px] text-text-muted/70">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
