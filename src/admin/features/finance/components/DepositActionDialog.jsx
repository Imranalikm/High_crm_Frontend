import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/overlays/AdminModal';

/**
 * Confirm dialog for deposit actions that need a reason (reject, flag, revert approval).
 * `onConfirm(reason)` receives the trimmed text.
 */
// The inner dialog is mounted only while open, so the reason box starts empty every time
export function DepositActionDialog({ open, ...props }) {
  return open ? <DepositActionDialogInner {...props} /> : null;
}

function DepositActionDialogInner({
  title,
  description,
  reasonLabel = 'Reason',
  reasonPlaceholder = '',
  reasonRequired = false,
  showReason = true,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  busy = false,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('');

  const trimmed = reason.trim();
  const canConfirm = !busy && (!showReason || !reasonRequired || trimmed.length > 0);

  return (
    <AdminModal
      open
      title={title}
      subtitle="Confirm deposit action"
      actionLabel="Deposit Review"
      onClose={onClose}
      maxWidth="max-w-[520px]"
      footer={(
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant={confirmVariant} onClick={() => onConfirm(trimmed)} disabled={!canConfirm}>{confirmLabel}</Button>
        </div>
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="text-[14px] leading-6 text-text-muted">{description}</div>
        {showReason && <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-text-muted/70">
            {reasonLabel}{reasonRequired ? ' (required)' : ' (optional)'}
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={reasonPlaceholder}
            rows={3}
            maxLength={500}
            className="w-full resize-none p-3 rounded-[8px] border border-border/20 bg-bg text-[13px] text-text outline-none focus:border-brand/40"
          />
        </div>}
      </div>
    </AdminModal>
  );
}
