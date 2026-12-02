// IB referral capture. A sign-up link like https://account.smatams.com/?ref=IB1029 is remembered
// for 30 days, so it still counts if the visitor comes back to register later. First touch wins:
// a stored, unexpired code isn't replaced by a later link.

const STORAGE_KEY = 'smatams-referral';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.code !== 'string' || !CODE_PATTERN.test(parsed.code) || typeof parsed.expiresAt !== 'number') return null;
    if (parsed.expiresAt < Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Call once before the router starts. Strips ?ref= from the address bar so it isn't shared on.
export function captureReferralFromUrl() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has('ref')) return;
  const code = url.searchParams.get('ref')?.trim() ?? '';

  url.searchParams.delete('ref');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);

  if (!CODE_PATTERN.test(code) || read()) return;
  try {
    const now = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ code, capturedAt: new Date(now).toISOString(), expiresAt: now + TTL_MS }));
  } catch {
    // Storage blocked (private mode etc.): the referral is lost, sign-up still works.
  }
}

export function getStoredReferral() {
  const stored = read();
  return stored ? { code: stored.code, capturedAt: stored.capturedAt } : null;
}

export function clearStoredReferral() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
}
