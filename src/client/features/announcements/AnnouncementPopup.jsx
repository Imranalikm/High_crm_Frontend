import React, { useEffect, useState } from 'react';
import { apiClient } from '@/shared/api/client/apiClient';
import { socketClient } from '@/shared/api/client/socketClient';
import { AdminModal } from '@/shared/components/overlays/AdminModal';
import { Button } from '@/shared/components/ui/Button';
import { markNotificationRead, useMyNotifications } from '@/shared/hooks/useMyNotifications';
import { pendingPopups } from './popupQueue';

/** Messages sent by staff, shown one at a time until the client closes each. */
export function AnnouncementPopup() {
  const { items } = useMyNotifications();
  const [fetched, setFetched] = useState([]);
  const [dismissed, setDismissed] = useState(() => new Set());

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) return undefined;
    let active = true;
    const load = () => apiClient.get('/notifications/announcements/unread')
      .then((res) => { if (active && Array.isArray(res?.data)) setFetched(res.data); })
      .catch(() => { /* the bell still lists them */ });
    const socket = socketClient.connect(token);
    socket.on('connect', load); // catch up after a reconnect
    load();
    return () => {
      active = false;
      socket.off('connect', load);
    };
  }, []);

  const current = pendingPopups(fetched, items, dismissed)[0];
  if (!current) return null;

  const close = () => {
    setDismissed((prev) => new Set(prev).add(current.id));
    markNotificationRead(current.id);
  };

  return (
    <AdminModal
      open
      actionLabel="Announcement"
      title={<span className="block max-h-[18vh] overflow-y-auto text-[18px] leading-6 [overflow-wrap:anywhere]">{current.title}</span>}
      maxWidth="max-w-[520px]"
      onClose={close}
      footer={<div className="flex justify-end"><Button onClick={close}>OK</Button></div>}
    >
      <p className="max-h-[min(40vh,calc(82vh-220px))] overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere] text-[14px] leading-6 text-text-muted">
        {current.message}
      </p>
    </AdminModal>
  );
}
