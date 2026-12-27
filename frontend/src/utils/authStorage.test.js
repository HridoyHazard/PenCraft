import { describe, expect, it } from "vitest";
import {
  AUTH_STORAGE_KEY,
  clearStoredUser,
  readStoredUser,
  saveStoredUser,
} from "./authStorage";

const createStorage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
};

describe("auth storage", () => {
  const user = { _id: "abc123", name: "Ada", email: "ada@example.com" };

  it("reads and migrates the legacy storage key", () => {
    const storage = createStorage({ userInfo: JSON.stringify(user) });
    expect(readStoredUser(storage)).toEqual(user);
  });

  it("recovers from malformed or incomplete stored data", () => {
    const malformed = createStorage({ [AUTH_STORAGE_KEY]: "{broken" });
    expect(readStoredUser(malformed)).toBeNull();
    expect(malformed.getItem(AUTH_STORAGE_KEY)).toBeNull();

    const incomplete = createStorage({
      [AUTH_STORAGE_KEY]: JSON.stringify({ name: "No id" }),
    });
    expect(readStoredUser(incomplete)).toBeNull();
  });

  it("saves under the current key and clears legacy data", () => {
    const storage = createStorage({ userInfo: "old" });
    saveStoredUser(user, storage);
    expect(JSON.parse(storage.getItem(AUTH_STORAGE_KEY))).toEqual(user);
    expect(storage.getItem("userInfo")).toBeNull();
    clearStoredUser(storage);
    expect(storage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });
});
