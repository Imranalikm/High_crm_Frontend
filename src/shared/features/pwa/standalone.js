import { isStandalone } from './pwa';

/**
 * Inside the installed app (not in a normal browser tab) the page behaves like a
 * native app: no pinch, double-tap or keyboard/wheel zoom.
 */
export function initStandaloneMode() {
  if (!isStandalone()) return;

  document.documentElement.classList.add('pwa-standalone');
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');

  // iOS ignores user-scalable=no, so cancel its pinch gestures directly
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((type) => {
    document.addEventListener(type, (e) => e.preventDefault());
  });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  // Installed desktop app: Ctrl/Cmd + wheel and Ctrl/Cmd +, -, 0
  document.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['+', '=', '-', '_', '0'].includes(e.key)) e.preventDefault();
  });
}
