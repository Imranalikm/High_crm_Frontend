import React, { useState } from 'react';
import { PageShell } from '@/shared/components/layout/PageShell';
import { Toast } from '@/shared/components/ui/Toast';
import { useAdminSession } from '@/app/providers/AdminSessionProvider';
import { PERMISSIONS, hasPermission } from '@/shared/config/permissions/permissions';
import { SendNotificationForm } from '../components/SendNotificationForm';
import { BroadcastHistory } from '../components/BroadcastHistory';

export default function NotificationsPage() {
  const { permissions } = useAdminSession();
  const canEdit = hasPermission(permissions, PERMISSIONS.settings.edit);
  const [version, setVersion] = useState(0);
  const [toast, setToast] = useState('');

  const onSent = (count) => {
    setVersion((v) => v + 1);
    setToast(`Sent to ${count} ${count === 1 ? 'client' : 'clients'}.`);
    setTimeout(() => setToast(''), 4000);
  };

  return (
    <PageShell>
      <Toast msg={toast} />
      {canEdit && <SendNotificationForm onSent={onSent} />}
      <BroadcastHistory canEdit={canEdit} version={version} />
    </PageShell>
  );
}
