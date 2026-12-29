'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FaBell } from 'react-icons/fa';
import CatchUpDrawer from '@/components/notifications/catch-up.drawer';
import { urgentReminderText, visitedUrls } from '@/components/notifications/catch-up-format';
import { claimCatchUp } from '@/components/notifications/catch-up-session';
import { dismissUrgentReminder, showNotificationToast, showUrgentReminder } from '@/helpers/notification-toast';
import { popsUp } from '@/helpers/pop-up-alerts';
import { useNotificationSummary, useUnreadMessageCount } from '@/hooks';
import { usePopUpAlerts } from '@/hooks/notifications.hook';
import type { IUser } from '@/interfaces';
import { useAuth } from '@/providers';

const REMINDER_MS = 15 * 60_000;
// Admins pick a role here first; the catch-up waits for the first page of real work.
const ROLE_CHOOSER_PATH = '/';

// The first-time welcome tour (components/learn/welcome-tour.tsx) goes first; the catch-up follows once it is done.
const welcomeTourPending = (user: IUser | null) => Boolean(user && !user.onboardedAt && !user.mustResetPassword);

/**
 * The bell opens the catch-up panel. It also opens it by itself once per sign-in when anything is unread,
 * reminds every 15 minutes while urgent items stay unread, and marks notifications read when their page is opened.
 */
export default function NotificationsBell() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const { summary, markMatchingRead } = useNotificationSummary(isAuthenticated);
  const unreadMessages = useUnreadMessageCount(isAuthenticated);
  const popUpAlerts = usePopUpAlerts();
  const [open, setOpen] = useState(false);
  const urgentCount = useRef(0);
  const newestUrgentSeen = useRef<string | undefined>(undefined);

  const unread = summary?.unread ?? 0;
  const urgent = summary?.urgent.length ?? 0;
  const hasUrgent = urgent > 0;
  // The reminder pops up too, so it only counts the urgent items the person still wants to pop up.
  const urgentPopUps = summary?.urgent.filter((n) => popsUp(n, popUpAlerts)).length ?? 0;
  const remindOfUrgent = urgentPopUps > 0;
  const openPanel = useCallback(() => setOpen(true), []);
  const closePanel = useCallback(() => setOpen(false), []);
  const markVisited = useCallback(
    (actionUrl: string) => void markMatchingRead({ actionUrl }).catch(() => undefined),
    [markMatchingRead],
  );

  useEffect(() => {
    urgentCount.current = urgentPopUps;
  }, [urgentPopUps]);

  // Fallback for a dropped live stream: toast urgent items newer than any seen before (never the backlog on load).
  useEffect(() => {
    if (!summary) return;
    const since = newestUrgentSeen.current;
    const newest = summary.urgent[0]?.createdAt ?? '';
    newestUrgentSeen.current = since && since > newest ? since : newest;
    if (since === undefined) return;
    summary.urgent
      .filter((n) => n.createdAt > since)
      .forEach((n) => showNotificationToast(n, (url) => router.push(url)));
  }, [summary, router]);

  useEffect(() => {
    if (open || !remindOfUrgent) return;
    const timer = setInterval(
      () => showUrgentReminder(urgentReminderText(urgentCount.current), openPanel),
      REMINDER_MS,
    );
    return () => {
      clearInterval(timer);
      dismissUrgentReminder();
    };
  }, [open, remindOfUrgent, openPanel]);

  const catchUpUserId =
    summary && unreadMessages !== undefined && pathname !== ROLE_CHOOSER_PATH && !welcomeTourPending(user)
      ? user?.id
      : undefined;
  const badge = unread > 99 ? '99+' : unread > 0 ? String(unread) : null;
  const label = ['Notifications', badge && `${badge} unread`, hasUrgent && `${urgent} urgent`]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openPanel}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface hover:text-ink"
      >
        <FaBell className="h-4 w-4" />
        {badge && (
          <span
            aria-hidden
            className={`absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold tabular-nums text-white ${
              hasUrgent ? 'bg-critical' : 'bg-brand'
            }`}
          >
            {badge}
          </span>
        )}
      </button>

      <CatchUpDrawer open={open} onClose={closePanel} />

      {catchUpUserId && (
        <OpenOncePerSignIn
          userId={catchUpUserId}
          worthOpening={unread > 0 || (unreadMessages ?? 0) > 0}
          onOpen={openPanel}
        />
      )}
      {summary && (
        <Suspense fallback={null}>
          <ReadOnVisit urls={summary.urls} onVisit={markVisited} />
        </Suspense>
      )}
    </>
  );
}

/** Decides once per sign-in, as soon as the first page has loaded what is unread, whether to open the catch-up. */
function OpenOncePerSignIn({
  userId,
  worthOpening,
  onOpen,
}: {
  userId: string;
  worthOpening: boolean;
  onOpen: () => void;
}) {
  useEffect(() => {
    if (claimCatchUp(userId) && worthOpening) onOpen();
  }, [userId, worthOpening, onOpen]);
  return null;
}

/** Opening a page a notification points to marks it read; checked once per route, not on every refresh. */
function ReadOnVisit({ urls, onVisit }: { urls: readonly string[]; onVisit: (url: string) => void }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const checked = useRef<string | null>(null);

  useEffect(() => {
    const route = `${pathname}?${search}`;
    if (checked.current === route) return;
    checked.current = route;
    visitedUrls(pathname, search, urls).forEach(onVisit);
  }, [pathname, search, urls, onVisit]);

  return null;
}
