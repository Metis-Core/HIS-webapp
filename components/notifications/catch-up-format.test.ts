import { describe, expect, it } from 'vitest';
import { MessageTeamEnum } from '@/enum/message.enum';
import { UserRoleEnum } from '@/enum/user.enum';
import type { IConversation, ITeamConversation } from '@/interfaces';
import {
  catchUpLine,
  initialsOf,
  moduleLabel,
  relativeTime,
  unreadThreads,
  urgentReminderText,
  visitedUrls,
} from './catch-up-format';

const now = new Date(2026, 11, 28, 15, 0);
const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000);

describe('relativeTime', () => {
  it('counts minutes and hours today, then names the day, then gives the date', () => {
    expect(relativeTime(minutesAgo(0.5), now)).toBe('Just now');
    expect(relativeTime(minutesAgo(5), now)).toBe('5 min ago');
    expect(relativeTime(minutesAgo(150), now)).toBe('2 h ago');
    expect(relativeTime(new Date(2026, 11, 27, 23, 30), now)).toBe('Yesterday');
    expect(relativeTime(new Date(2026, 11, 24, 9, 0), now)).toBe('Thu');
    expect(relativeTime(new Date(2026, 11, 1, 9, 0), now)).toBe('01 Dec 2026');
  });

  it('says minutes for something late last night rather than "Yesterday"', () => {
    const justAfterMidnight = new Date(2026, 11, 28, 0, 10);
    expect(relativeTime(new Date(2026, 11, 27, 23, 50), justAfterMidnight)).toBe('20 min ago');
  });
});

describe('catchUpLine', () => {
  it('greets by name with the unread and urgent counts', () => {
    expect(catchUpLine('Amina', 12, 2, 3)).toBe('Welcome back, Amina. 12 unread · 2 need your attention');
    expect(catchUpLine('Amina', 4, 1, 0)).toBe('Welcome back, Amina. 4 unread · 1 needs your attention');
  });

  it('falls back to unread messages, then to all caught up', () => {
    expect(catchUpLine(undefined, 0, 0, 1)).toBe('Welcome back. 1 unread message');
    expect(catchUpLine('Amina', 0, 0, 0)).toBe("Welcome back, Amina. You're all caught up.");
  });
});

describe('urgentReminderText', () => {
  it('agrees with the count', () => {
    expect(urgentReminderText(1)).toBe('1 urgent item still needs you');
    expect(urgentReminderText(2)).toBe('2 urgent items still need you');
  });
});

describe('moduleLabel', () => {
  it('names known modules and capitalises any other', () => {
    expect(moduleLabel('orders')).toBe('Imaging & procedures');
    expect(moduleLabel('general')).toBe('General');
    expect(moduleLabel('day-close')).toBe('Day close');
  });
});

describe('initialsOf', () => {
  it('takes the first letters of two words, or two letters of one', () => {
    expect(initialsOf('amina.nakato')).toBe('AN');
    expect(initialsOf('Pharmacy')).toBe('PH');
    expect(initialsOf('  ')).toBe('?');
  });
});

describe('unreadThreads', () => {
  const person = (id: string, unread: number, createdAt: string, mine = false): IConversation => ({
    user: { id, username: `user-${id}`, role: UserRoleEnum.NURSE },
    lastMessage: { body: 'See bed 4', createdAt, mine },
    unread,
  });
  const team: ITeamConversation = {
    team: MessageTeamEnum.PHARMACY,
    label: 'Pharmacy',
    lastMessage: { body: 'Out of ORS', createdAt: '2026-12-28T12:00:00Z', mine: false, senderName: 'okello' },
    unread: 2,
  };

  it('keeps only conversations with unread messages, newest first, with a link to each', () => {
    const threads = unreadThreads(
      [person('a', 1, '2026-12-28T10:00:00Z', true), person('b', 0, '2026-12-28T13:00:00Z')],
      [team],
    );

    expect(threads.map((t) => [t.name, t.preview, t.unread, t.href])).toEqual([
      ['Pharmacy', 'okello: Out of ORS', 2, '/messages?team=pharmacy'],
      ['user-a', 'You: See bed 4', 1, '/messages?with=a'],
    ]);
  });
});

describe('visitedUrls', () => {
  const urls = ['/messages?with=u2', '/lab', '/patients/p1'];

  it('matches the page with its query and the page alone', () => {
    expect(visitedUrls('/messages', 'with=u2', urls)).toEqual(['/messages?with=u2']);
    expect(visitedUrls('/lab', 'tab=orders', urls)).toEqual(['/lab']);
    expect(visitedUrls('/patients/p1', '', urls)).toEqual(['/patients/p1']);
  });

  it('matches nothing on an unrelated page', () => {
    expect(visitedUrls('/patients', '', urls)).toEqual([]);
  });
});
