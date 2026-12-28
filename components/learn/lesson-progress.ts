'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

const CHANGED = 'metis-learn-progress';
const storageKey = (userId: string) => `metis.learn.${userId}.done`;

const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
};

export const lessonId = (guide: string, lesson: string) => `${guide}/${lesson}`;

/** Lessons the user has marked done, kept on this device per user. */
export function useLessonProgress(userId: string | undefined) {
  const raw = useSyncExternalStore(
    subscribe,
    () => (userId ? (localStorage.getItem(storageKey(userId)) ?? '[]') : '[]'),
    () => '[]',
  );
  const done = useMemo(() => new Set<string>(JSON.parse(raw) as string[]), [raw]);

  const toggle = useCallback(
    (id: string) => {
      if (!userId) return;
      const next = new Set(done);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(storageKey(userId), JSON.stringify([...next]));
      window.dispatchEvent(new Event(CHANGED));
    },
    [userId, done],
  );

  return { done, toggle };
}
