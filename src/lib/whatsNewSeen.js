const STORAGE_KEY = 'invin_whats_new_seen_version';
const SEEN_EVENT = 'invin-whats-new-seen';

export function hasUnseenWhatsNew(version) {
  if (!version) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== version;
  } catch {
    return false;
  }
}

export function markWhatsNewSeen(version) {
  if (!version) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, version);
    window.dispatchEvent(new CustomEvent(SEEN_EVENT, { detail: version }));
  } catch {
    // Ignore storage errors (private browsing / restricted storage)
  }
}

export function subscribeWhatsNewSeen(callback) {
  const handler = () => callback();
  window.addEventListener(SEEN_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(SEEN_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
