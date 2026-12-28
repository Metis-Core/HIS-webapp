import { differenceInCalendarDays, format } from 'date-fns';
import { NotificationPriorityEnum } from '@/enum/notification.enum';
import { formatDay } from '@/helpers/format';
import type { IConversation, ITeamConversation } from '@/interfaces';

/** Updates rows hold the routine notifications; urgent ones stay until opened or acknowledged one by one. */
export const ROUTINE_PRIORITIES = [NotificationPriorityEnum.NORMAL, NotificationPriorityEnum.LOW];

const MINUTE_MS = 60_000;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** WhatsApp-style time: "Just now", "5 min ago", "3 h ago", "Yesterday", "Mon", then the date. */
export function relativeTime(value: string | Date, now: Date = new Date()): string {
  const at = new Date(value);
  const minutes = Math.floor((now.getTime() - at.getTime()) / MINUTE_MS);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const days = differenceInCalendarDays(now, at);
  if (days === 0) return `${Math.floor(minutes / 60)} h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return format(at, 'EEE');
  return formatDay(at);
}

/** "Welcome back, Amina. 12 unread · 2 need your attention" */
export function catchUpLine(name: string | undefined, unread: number, urgent: number, unreadMessages: number) {
  const parts: string[] = [];
  if (unread > 0) parts.push(`${unread} unread`);
  else if (unreadMessages > 0) parts.push(plural(unreadMessages, 'unread message'));
  if (urgent > 0) parts.push(`${urgent} ${urgent === 1 ? 'needs' : 'need'} your attention`);
  const greeting = name ? `Welcome back, ${name}.` : 'Welcome back.';
  return `${greeting} ${parts.length > 0 ? parts.join(' · ') : "You're all caught up."}`;
}

/** "2 urgent items still need you" */
export const urgentReminderText = (count: number) =>
  `${plural(count, 'urgent item')} still ${count === 1 ? 'needs' : 'need'} you`;

const MODULE_LABELS: Record<string, string> = {
  general: 'General',
  lab: 'Lab',
  patients: 'Patients',
  pharmacy: 'Pharmacy',
  queue: 'Queue',
  inventory: 'Inventory',
  messages: 'Messages',
  orders: 'Imaging & procedures',
  maternity: 'Mother & child',
};

/** A summary module (first segment of a notification link) as people say it. */
export const moduleLabel = (module: string) =>
  MODULE_LABELS[module] ?? `${module.charAt(0).toUpperCase()}${module.slice(1).replaceAll('-', ' ')}`;

/** "amina.nakato" → "AN", "Pharmacy" → "PH". */
export function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);
  const letters = words.length > 1 ? `${words[0][0]}${words[1][0]}` : (words[0] ?? '').slice(0, 2);
  return letters.toUpperCase() || '?';
}

export interface UnreadThread {
  key: string;
  name: string;
  team: boolean;
  preview: string;
  at: string;
  unread: number;
  href: string;
}

/** Direct and team conversations with unread messages, newest first. */
export function unreadThreads(conversations: IConversation[], teams: ITeamConversation[]): UnreadThread[] {
  const people = conversations
    .filter((c) => c.unread > 0)
    .map((c) => ({
      key: `with:${c.user.id}`,
      name: c.user.username,
      team: false,
      preview: `${c.lastMessage.mine ? 'You: ' : ''}${c.lastMessage.body}`,
      at: c.lastMessage.createdAt,
      unread: c.unread,
      href: `/messages?with=${c.user.id}`,
    }));
  const groups = teams
    .filter((t) => t.unread > 0)
    .map((t) => ({
      key: `team:${t.team}`,
      name: t.label,
      team: true,
      preview: `${t.lastMessage.mine ? 'You' : t.lastMessage.senderName}: ${t.lastMessage.body}`,
      at: t.lastMessage.createdAt,
      unread: t.unread,
      href: `/messages?team=${t.team}`,
    }));
  return [...people, ...groups].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

/** Notification links the open page satisfies: the page with its query, and the page alone. */
export function visitedUrls(pathname: string, search: string, urls: readonly string[]): string[] {
  const exact = search ? `${pathname}?${search}` : pathname;
  return [...new Set([exact, pathname])].filter((url) => urls.includes(url));
}
