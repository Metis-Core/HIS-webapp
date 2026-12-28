'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { IconType } from 'react-icons';
import {
  FaBaby,
  FaBell,
  FaCheckCircle,
  FaClipboardList,
  FaCommentDots,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaMicroscope,
  FaPills,
  FaUserInjured,
  FaUsers,
  FaWarehouse,
  FaXRay,
} from 'react-icons/fa';
import Button from '@/components/buttons/button';
import Drawer from '@/components/drawers/drawer';
import Pill from '@/components/pills/pill';
import EmptyState from '@/components/state/empty.state';
import { RowAction } from '@/components/tables/data-table';
import { ButtonVariantEnum, NotificationPriorityEnum, PillVariantEnum } from '@/enum';
import { formatTimestamp } from '@/helpers/format';
import { toastPromise } from '@/helpers/toast';
import { useConversations, useNotificationSummary, useTeamConversations } from '@/hooks';
import type { INotificationDigest, INotificationGroup } from '@/interfaces';
import { useAuth } from '@/providers';
import {
  ROUTINE_PRIORITIES,
  catchUpLine,
  initialsOf,
  moduleLabel,
  relativeTime,
  unreadThreads,
  type UnreadThread,
} from './catch-up-format';
import CountBubble from './count-bubble';

const URGENT_TONE = {
  [NotificationPriorityEnum.CRITICAL]: {
    label: 'Critical',
    pill: PillVariantEnum.DANGER,
    edge: 'border-l-critical',
    Icon: FaExclamationCircle,
  },
  [NotificationPriorityEnum.HIGH]: {
    label: 'High',
    pill: PillVariantEnum.WARNING,
    edge: 'border-l-watch',
    Icon: FaExclamationTriangle,
  },
};

// Same icons as the sidebar, so a module is recognised at a glance.
const MODULE_ICON: Record<string, IconType> = {
  lab: FaMicroscope,
  patients: FaUserInjured,
  pharmacy: FaPills,
  queue: FaClipboardList,
  inventory: FaWarehouse,
  messages: FaCommentDots,
  orders: FaXRay,
  maternity: FaBaby,
};

const quietly = (work: Promise<unknown>) => void work.catch(() => undefined);

interface CatchUpDrawerProps {
  open: boolean;
  onClose: () => void;
}

/** "While you were away": what needs the signed-in user, urgent first, then unread messages, then other updates. */
export default function CatchUpDrawer({ open, onClose }: CatchUpDrawerProps) {
  return (
    <Drawer open={open} onClose={onClose} title="While you were away" width="w-125">
      <CatchUp onClose={onClose} />
    </Drawer>
  );
}

function CatchUp({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { user } = useAuth();
  const { summary, error, refresh, markRead, markMatchingRead, markAllRead } = useNotificationSummary();
  const { conversations } = useConversations();
  const teams = useTeamConversations();

  if (!summary) return error ? <LoadError onRetry={() => void refresh()} /> : <CatchUpSkeleton />;

  const threads = unreadThreads(conversations, teams);
  const unreadMessages = threads.reduce((total, thread) => total + thread.unread, 0);
  const { urgent, groups, unread } = summary;
  const nothingToShow = urgent.length === 0 && threads.length === 0 && groups.length === 0;

  const go = (url: string | null) => {
    onClose();
    router.push(url || '/notifications');
  };

  const openItem = (item: INotificationDigest) => {
    go(item.actionUrl);
    quietly(markRead(item.id));
  };

  const acknowledge = (item: INotificationDigest) =>
    toastPromise(markRead(item.id), {
      loading: 'Marking as read…',
      success: 'Marked as read',
      error: "Couldn't mark it as read — retry",
    });

  const openGroup = (group: INotificationGroup) => {
    go(group.latest.actionUrl);
    quietly(markMatchingRead({ module: group.module, priorities: ROUTINE_PRIORITIES }));
  };

  const readAll = () =>
    toastPromise(markAllRead(), {
      loading: 'Marking all as read…',
      success: 'All marked as read',
      error: "Couldn't mark all as read — retry",
    });

  return (
    <div className="flex min-h-full flex-col gap-6">
      <p className="text-sm text-ink">
        {catchUpLine(user?.firstName || user?.username, unread, urgent.length, unreadMessages)}
      </p>

      {nothingToShow ? (
        <EmptyState message={unread > 0 ? 'Nothing new needs you' : "You're all caught up"} icon={FaCheckCircle} />
      ) : (
        <>
          {urgent.length > 0 && (
            <Section title="Needs your attention" count={urgent.length}>
              {urgent.map((item) => (
                <UrgentCard
                  key={item.id}
                  item={item}
                  onOpen={() => openItem(item)}
                  onAcknowledge={() => acknowledge(item)}
                />
              ))}
            </Section>
          )}
          {threads.length > 0 && (
            <Section title="Messages" count={threads.length}>
              {threads.map((thread) => (
                <ThreadRow key={thread.key} thread={thread} onOpen={() => go(thread.href)} />
              ))}
            </Section>
          )}
          {groups.length > 0 && (
            <Section title="Updates" count={groups.length}>
              {groups.map((group) => (
                <GroupRow key={group.module} group={group} onOpen={() => openGroup(group)} />
              ))}
            </Section>
          )}
        </>
      )}

      <footer className="sticky bottom-0 -mx-5 -mb-6 mt-auto flex items-center justify-between gap-3 border-t border-line bg-surface-raised px-5 py-3">
        <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={readAll} disabled={unread === 0}>
          Mark all as read
        </Button>
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={() => go('/notifications')}>
          See all notifications
        </Button>
      </footer>
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
        {title}
        <span className="text-xs font-medium text-ink-muted tabular-nums">{count}</span>
      </h3>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  );
}

function When({ at, className = 'text-ink-muted' }: { at: string; className?: string }) {
  return (
    <time dateTime={at} title={formatTimestamp(at)} className={`shrink-0 text-xs tabular-nums ${className}`}>
      {relativeTime(at)}
    </time>
  );
}

interface UrgentCardProps {
  item: INotificationDigest;
  onOpen: () => void;
  onAcknowledge: () => void;
}

function UrgentCard({ item, onOpen, onAcknowledge }: UrgentCardProps) {
  const tone =
    item.priority === NotificationPriorityEnum.CRITICAL
      ? URGENT_TONE[NotificationPriorityEnum.CRITICAL]
      : URGENT_TONE[NotificationPriorityEnum.HIGH];
  return (
    <li className={`rounded-xl border border-l-4 border-line ${tone.edge} bg-surface-raised p-4`}>
      <div className="flex items-center justify-between gap-3">
        <Pill variant={tone.pill} icon={<tone.Icon aria-hidden className="h-3 w-3" />}>
          {tone.label}
        </Pill>
        <When at={item.createdAt} />
      </div>
      <h4 className="mt-2 text-sm font-semibold text-ink">{item.title}</h4>
      <p className="mt-0.5 line-clamp-2 text-sm text-ink-muted">{item.body}</p>
      <div className="mt-3 flex items-center gap-4">
        <Button type="button" onClick={onOpen}>
          Open
        </Button>
        <RowAction onClick={onAcknowledge}>Got it</RowAction>
      </div>
    </li>
  );
}

function ThreadRow({ thread, onOpen }: { thread: UnreadThread; onOpen: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-surface"
      >
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand"
        >
          {initialsOf(thread.name)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-ink">
              {thread.team && <FaUsers aria-label="Team" className="h-3 w-3 shrink-0 text-ink-muted" />}
              <span className="truncate">{thread.name}</span>
            </span>
            <When at={thread.at} className="font-medium text-brand" />
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm text-ink-muted">{thread.preview}</span>
            <CountBubble count={thread.unread} label="unread messages" />
          </span>
        </span>
      </button>
    </li>
  );
}

function GroupRow({ group, onOpen }: { group: INotificationGroup; onOpen: () => void }) {
  const Icon = MODULE_ICON[group.module] ?? FaBell;
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-surface"
      >
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink-muted"
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink">{moduleLabel(group.module)}</span>
            <When at={group.latest.createdAt} />
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm text-ink-muted">
              <span className="text-ink">{group.latest.title}</span> · {group.latest.body}
            </span>
            <CountBubble count={group.count} label="unread updates" />
          </span>
        </span>
      </button>
    </li>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical"
    >
      <span className="flex items-center gap-2">
        <FaExclamationCircle aria-hidden className="h-4 w-4 shrink-0" />
        Couldn&apos;t load what you missed.
      </span>
      <RowAction onClick={onRetry}>Retry</RowAction>
    </div>
  );
}

function CatchUpSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading what you missed" className="flex flex-col gap-4">
      <div className="h-4 w-3/4 animate-pulse rounded bg-surface" />
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-full bg-surface" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}
