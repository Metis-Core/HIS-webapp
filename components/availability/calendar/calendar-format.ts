import { differenceInMinutes, format } from 'date-fns';
import { AvailabilityStatusEnum } from '@/enum';
import type { IAvailabilityWindow, IStaffCalendarRow } from '@/interfaces';
import { AVAILABILITY_LABEL } from '../availability-status';
import type { DaySummary, DayWindow } from './day-status';

const NOT_WORKING_ACCOUNTS = new Set(['suspended', 'inactive']);

/** Suspended or deactivated accounts are shown as not around, whatever their periods say. */
export const isNotWorking = (row: Pick<IStaffCalendarRow, 'accountStatus'>) =>
  NOT_WORKING_ACCOUNTS.has(row.accountStatus);

export const HATCHED =
  'bg-[repeating-linear-gradient(135deg,var(--line)_0,var(--line)_4px,transparent_4px,transparent_8px)] text-ink-muted';

const time = (value: Date) => format(value, 'HH:mm');

export function windowTimes(window: DayWindow, day: Date): string {
  const startsAtMidnight = window.start.getTime() === day.getTime();
  const runsPastDay = window.end.getTime() - day.getTime() >= 24 * 60 * 60 * 1000;
  if (startsAtMidnight && runsPastDay) return 'all day';
  if (runsPastDay) return `from ${time(window.start)}`;
  if (startsAtMidnight) return `until ${time(window.end)}`;
  return `${time(window.start)}–${time(window.end)}`;
}

/** Tooltip and screen-reader text for one person on one day. */
export function describeDay(row: IStaffCalendarRow, day: Date, summary: DaySummary): string {
  const heading = `${row.username} · ${format(day, 'EEE d MMM')}`;
  if (isNotWorking(row)) return `${heading}: account ${row.accountStatus}`;
  if (summary.windows.length === 0) return `${heading}: available all day`;
  const parts = summary.windows.map((window) => {
    const open = window.openEnded && window.end.getTime() - day.getTime() >= 24 * 60 * 60 * 1000;
    return `${AVAILABILITY_LABEL[window.status]} ${windowTimes(window, day)}${open ? ' (until marked available)' : ''}${
      window.note ? ` — ${window.note}` : ''
    }`;
  });
  return `${heading}: ${parts.join('; ')}${summary.allDay ? '' : '; available otherwise'}`;
}

/** How long a period lasts: minutes and hours for busy spells, days for leave. */
export function periodLength(period: IAvailabilityWindow): string {
  if (!period.endsAt) return 'Until marked available';
  const minutes = differenceInMinutes(new Date(period.endsAt), new Date(period.startsAt));
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 24 * 60) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
  }
  const days = Math.round(minutes / (24 * 60));
  return `${days} day${days === 1 ? '' : 's'}`;
}

export const isUnavailable = (summary: DaySummary) => summary.status !== AvailabilityStatusEnum.AVAILABLE;
