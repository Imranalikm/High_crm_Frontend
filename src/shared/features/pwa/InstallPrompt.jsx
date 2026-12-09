import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { dismissInstall, installDismissed, promptInstall } from './pwa';
import { usePwa } from './usePwa';

/** "Install app" card: native prompt on Android/desktop Chrome, a how-to hint on iPhone. */
export function InstallPrompt() {
  const { canInstall, iosHint, installed, forceShow, inApp } = usePwa();
  const [ready, setReady] = useState(false);

  // Do not greet people with a prompt the instant the page opens
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 4000);
    return () => clearTimeout(t);
  }, []);

  if (installed || !(canInstall || iosHint)) return null;
  if (!forceShow && (!ready || installDismissed())) return null;

  return (
    <div role="dialog" aria-label="Install app" className="fixed left-1/2 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[150] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 animate-in fade-in slide-in-from-top-4 duration-300 md:left-auto md:right-5 md:top-[4.5rem] md:translate-x-0">
      <div className="flex items-start gap-3 rounded-2xl border border-border/40 bg-surface/95 p-3.5 shadow-2xl backdrop-blur-xl">
        <img src="/pwa/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-text">Install Smatams</p>
          {canInstall ? (
            <p className="text-[11.5px] text-text-muted">Add the app to your home screen for faster, full-screen access.</p>
          ) : (
            <p className="text-[11.5px] leading-relaxed text-text-muted">
              {inApp
                ? <>Open this page in <b>Safari</b> first, then tap <Share size={11} className="mx-0.5 inline -translate-y-px" /> <b>Share</b> → <b>Add to Home Screen</b>.</>
                : <>Tap <Share size={11} className="mx-0.5 inline -translate-y-px" /> <b>Share</b> in the browser bar, then <b>Add to Home Screen</b>.</>}
            </p>
          )}
          {canInstall && (
            <button
              onClick={promptInstall}
              className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-[12.5px] font-semibold text-text-on-accent transition hover:bg-brand-hover"
            >
              <Download size={13} /> Install
            </button>
          )}
        </div>
        <button onClick={dismissInstall} aria-label="Not now" className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
