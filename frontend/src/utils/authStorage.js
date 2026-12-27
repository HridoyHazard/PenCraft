export const AUTH_STORAGE_KEY = "pencraft.user";
const LEGACY_AUTH_STORAGE_KEY = "userInfo";

const getStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};

export const readStoredUser = (storage = getStorage()) => {
  if (!storage) return null;

  try {
    const raw =
      storage.getItem(AUTH_STORAGE_KEY) ??
      storage.getItem(LEGACY_AUTH_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed._id !== "string" ||
      typeof parsed.email !== "string"
    ) {
      storage.removeItem(AUTH_STORAGE_KEY);
      storage.removeItem(LEGACY_AUTH_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    storage.removeItem(AUTH_STORAGE_KEY);
    storage.removeItem(LEGACY_AUTH_STORAGE_KEY);
    return null;
  }
};

export const saveStoredUser = (user, storage = getStorage()) => {
  if (!storage) return;

  try {
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    storage.removeItem(LEGACY_AUTH_STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private mode; the session still works in memory.
  }
};

export const clearStoredUser = (storage = getStorage()) => {
  if (!storage) return;

  try {
    storage.removeItem(AUTH_STORAGE_KEY);
    storage.removeItem(LEGACY_AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
};
