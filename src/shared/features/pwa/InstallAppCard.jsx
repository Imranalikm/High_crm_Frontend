import React from 'react';
import { Download, PlusSquare, Share, Smartphone } from 'lucide-react';
import { promptInstall } from './pwa';
import { usePwa } from './usePwa';

/** Always-visible "Install the app" card (Account → Overview). Never hidden by a dismissal. */
export function InstallAppCard() {
  const { canInstall, iosHint, installed, inApp } = usePwa();
  if (installed || !(canInstall || iosHint)) return null;

  return (
    <div className="rounded-[10px] border border-brand/30 bg-brand/[0.05] p-4 sm:p-5">
      <div className="flex items-start gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand"><Smartphone size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-text">Install Smatams on your phone</p>
          <p className="mt-0.5 text-[12px] text-text-muted">Open it from your home screen in full screen, like any other app.</p>

          {canInstall ? (
            <button onClick={promptInstall} className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-5 text-[13px] font-semibold text-text-on-accent transition hover:bg-brand-hover">
              <Download size={14} /> Install app
            </button>
          ) : (
            <ol className="mt-3 space-y-2 text-[12.5px] text-text">
              {inApp && <li className="rounded-lg bg-warning/10 px-3 py-2 text-warning">You are in an in-app browser. Open this page in <b>Safari</b> first.</li>}
              <li className="flex items-center gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[10.5px] font-bold text-brand">1</span>Tap the <Share size={14} className="text-brand" /> <b>Share</b> button</li>
              <li className="flex items-center gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[10.5px] font-bold text-brand">2</span>Choose <PlusSquare size={14} className="text-brand" /> <b>Add to Home Screen</b></li>
              <li className="flex items-center gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[10.5px] font-bold text-brand">3</span>Tap <b>Add</b></li>
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
