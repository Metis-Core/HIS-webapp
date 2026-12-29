'use client';

import { useMemo } from 'react';
import { useAuth } from '@/providers';
import { useLessonProgress } from './lesson-progress';
import { pathGuides, pathProgress } from './path-progress';

/** The signed-in user's role path and their progress on it; updates as soon as a lesson is marked done. */
export function useLearnPath() {
  const { user, effectiveRole } = useAuth();
  const role = effectiveRole ?? user?.role ?? null;
  const { done, toggle } = useLessonProgress(user?.id);
  const guides = useMemo(() => pathGuides(role), [role]);
  const progress = useMemo(() => pathProgress(guides, done), [guides, done]);

  return { user, role, done, toggle, progress };
}
