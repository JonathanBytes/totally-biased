// localStorage can throw: storage may be disabled, or a write may exceed the
// quota. A failed read or write loses that piece of saved data; it must never
// take the app down.

export const storageKeys = {
  session: "rankingSession",
  // Format used before binary insertion; read once to migrate, then removed.
  legacySession: "comparisonPanelState",
  result: "rankingResult",
  unsavedList: "unsavedList",
} as const;

type StorageKey = (typeof storageKeys)[keyof typeof storageKeys];

export function loadJson(key: StorageKey): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveJson(key: StorageKey, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save "${key}" to localStorage`, error);
  }
}

export function removeKey(key: StorageKey): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage is unavailable, so there is nothing to remove.
  }
}
