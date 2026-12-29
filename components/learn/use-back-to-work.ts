'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { BACK_TO_WORK_FALLBACK, backToWorkHref, workPageKey, workPath } from './back-to-work';

const readRemembered = (userId: string | undefined) => {
  if (!userId) return null;
  try {
    return sessionStorage.getItem(workPageKey(userId));
  } catch {
    return null;
  }
};

const noSubscription = () => () => undefined;

/** Where the Learning centre's Back to work goes; worked out in the browser. */
export function useBackToWork(userId: string | undefined) {
  return useSyncExternalStore(
    noSubscription,
    () =>
      backToWorkHref({
        remembered: readRemembered(userId),
        referrer: document.referrer,
        origin: window.location.origin,
      }),
    () => BACK_TO_WORK_FALLBACK,
  );
}

/**
 * Remembers the work page this tab is on, so Back to work in the Learning centre returns to it.
 * Moving between pages inside the app never changes document.referrer, so the referrer alone can't tell.
 */
export function useRememberWorkPage(userId: string | undefined) {
  const pathname = usePathname();

  useEffect(() => {
    if (!userId || !workPath(pathname, window.location.origin)) return;
    const remember = () => {
      const here = workPath(window.location.href, window.location.origin);
      try {
        if (here) sessionStorage.setItem(workPageKey(userId), here);
      } catch {
        // Storage is blocked: Back to work falls back to the referrer or the dashboard.
      }
    };
    remember();
    // Lists keep their page and filters in the URL; take the latest when a link to the Learning centre is followed.
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href^="/learn"]')) remember();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname, userId]);
}
