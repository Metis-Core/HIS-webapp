export const BACK_TO_WORK_FALLBACK = '/dashboard';

/** Session storage key for the last work page this browser tab was on. */
export const workPageKey = (userId: string) => `metis.learn.${userId}.returnTo`;

const NOT_WORK = /^\/(learn|auth)(\/|$)/;

/** The in-app path of a URL, or null for another site, the Learning centre or the sign-in pages. */
export function workPath(url: string | null | undefined, origin: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url, origin);
    if (parsed.origin !== origin || NOT_WORK.test(parsed.pathname)) return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/** Where Back to work goes: the work page remembered in this tab, else the referring page, else the dashboard. */
export const backToWorkHref = ({
  remembered,
  referrer,
  origin,
}: {
  remembered: string | null;
  referrer: string;
  origin: string;
}) => workPath(remembered, origin) ?? workPath(referrer, origin) ?? BACK_TO_WORK_FALLBACK;
