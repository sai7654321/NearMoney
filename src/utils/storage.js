const PREFIX = 'nearmoney_v2_';

export const STORAGE_KEYS = {
  requests: `${PREFIX}requests`,
  history: `${PREFIX}history`,
  activeMatch: `${PREFIX}active_match`,
  mode: `${PREFIX}mode`,
  radius: `${PREFIX}radius`,
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
}
