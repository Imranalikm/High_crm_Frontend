import { registerSW } from 'virtual:pwa-register';

/**
 * PWA runtime: service worker registration, "new version ready" state and the
 * install prompt, kept in one small store so any component can use it.
 */
const DISMISS_KEY = 'pwa_install_dismissed_at';
const DISMISS_DAYS = 30;

export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent)
  || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

let deferredPrompt = null;
let registration = null;
let updateSW = null;
// Browsers embedded in other apps (Instagram, Facebook, WhatsApp...) cannot add to the home screen
const inAppBrowser = () => /FBAN|FBAV|Instagram|Line\/|MicroMessenger|Twitter|Snapchat|LinkedInApp|WhatsApp|GSA\//i.test(window.navigator.userAgent);

let state = { inApp: false, canInstall: false, iosHint: false, installed: isStandalone(), needRefresh: false, forceShow: false };
const listeners = new Set();
const setState = (patch) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };

export const subscribePwa = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const getPwaState = () => state;

export function installDismissed() {
  const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
  return at && Date.now() - at < DISMISS_DAYS * 86400000;
}
export function dismissInstall() {
  localStorage.setItem(DISMISS_KEY, String(Date.now()));
  setState({ forceShow: false });
}
/** Ask for the prompt to be shown again (e.g. from the profile menu). */
export function showInstallPrompt() { setState({ forceShow: true }); }

export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable';
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  setState({ canInstall: false, forceShow: false });
  if (outcome === 'dismissed') dismissInstall();
  return outcome;
}

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Switch to the newest build. Waits for the new worker so a reload never serves the old cached app. */
export async function applyUpdate() {
  try { await registration?.update(); } catch { /* offline: fall through */ }
  for (let i = 0; i < 20 && !registration?.waiting; i += 1) await sleep(250);
  if (registration?.waiting && updateSW) { await updateSW(true); return; }
  window.location.reload();
}

export function initPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setState({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; setState({ canInstall: false, installed: true, forceShow: false }); });
  if (!isStandalone() && isIos()) setState({ iosHint: true, inApp: inAppBrowser() });

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    updateSW = registerSW({
      immediate: true,
      onNeedRefresh() { setState({ needRefresh: true }); },
      onRegisteredSW(_url, reg) {
        registration = reg || null;
        if (reg) setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      },
    });
  }
}
