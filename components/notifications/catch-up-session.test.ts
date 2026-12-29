import { describe, expect, it } from 'vitest';
import { claimCatchUp, forgetCatchUp } from './catch-up-session';

const memoryStore = (entries: Record<string, string> = {}) => {
  const values = new Map(Object.entries(entries));
  return {
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    values,
  };
};

describe('catch-up session flag', () => {
  it('lets the catch-up open by itself once per user until logout', () => {
    const store = memoryStore({ 'metis.viewAsRole': 'doctor' });

    expect(claimCatchUp('amina', store)).toBe(true);
    expect(claimCatchUp('amina', store)).toBe(false);
    expect(claimCatchUp('okello', store)).toBe(true);

    forgetCatchUp(store);

    expect([...store.values.keys()]).toEqual(['metis.viewAsRole']);
    expect(claimCatchUp('amina', store)).toBe(true);
  });
});
