'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

export { lessonId } from './path-progress';

const CHANGED = 'metis-learn-progress';
const doneKey = (userId: string) => `metis.learn.${userId}.done`;
const panelHiddenKey = (userId: string) => `metis.learn.${userId}.panelHidden`;

const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
};

const read = (key: string | null) => {
  if (!key) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** Saves on this device and tells every open view; other tabs hear the storage event. */
const write = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Storage is full or blocked, so nothing is kept on this device.
  }
};

const parseDone = (raw: string) => {
  try {
    const value: unknown = JSON.parse(raw);
    return new Set(Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);
  } catch {
    return new Set<string>();
  }
};

/** Lessons the user has marked done, kept on this device per user. */
export function useLessonProgress(userId: string | undefined) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(userId ? doneKey(userId) : null) ?? '[]',
    () => '[]',
  );
  const done = useMemo(() => parseDone(raw), [raw]);

  const toggle = useCallback(
    (id: string) => {
      if (!userId) return;
      const next = new Set(done);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      write(doneKey(userId), JSON.stringify([...next]));
    },
    [userId, done],
  );

  return { done, toggle };
}

/** Whether the user hid Getting started on their dashboard, kept on this device per user. */
export function useGettingStartedHidden(userId: string | undefined) {
  const hidden = useSyncExternalStore(
    subscribe,
    () => read(userId ? panelHiddenKey(userId) : null) === '1',
    () => false,
  );

  const setHidden = useCallback(
    (value: boolean) => {
      if (userId) write(panelHiddenKey(userId), value ? '1' : null);
    },
    [userId],
  );

  return { hidden, setHidden };
}
