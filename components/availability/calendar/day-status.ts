import { addDays } from 'date-fns';
import { AvailabilityStatusEnum } from '@/enum';
import type { IAvailabilityWindow } from '@/interfaces';

/** Same order as the API: being away outranks being busy, which outranks being available. */
const SEVERITY: Record<AvailabilityStatusEnum, number> = {
  [AvailabilityStatusEnum.AVAILABLE]: 0,
  [AvailabilityStatusEnum.BUSY]: 1,
  [AvailabilityStatusEnum.ON_LEAVE]: 2,
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: 2,
};

export interface DayWindow {
  periodId: string;
  status: AvailabilityStatusEnum;
  /** Clipped to the day. */
  start: Date;
  end: Date;
  note: string | null;
  /** The period has no end date: away until marked available. */
  openEnded: boolean;
}

export interface DaySummary {
  /** The most significant status at any time during the day. */
  status: AvailabilityStatusEnum;
  /** That status lasts the whole day. */
  allDay: boolean;
  /** Busy and away windows within the day, earliest first. */
  windows: DayWindow[];
}

export function summariseDay(periods: readonly IAvailabilityWindow[], day: Date): DaySummary {
  const dayEnd = addDays(day, 1);
  const windows = periods
    .map((period) => ({
      period,
      start: new Date(period.startsAt),
      end: period.endsAt ? new Date(period.endsAt) : null,
    }))
    .filter(({ start, end }) => start < dayEnd && (end === null || end > day))
    .map(({ period, start, end }) => ({
      periodId: period.id,
      status: period.status,
      start: start < day ? day : start,
      end: end === null || end > dayEnd ? dayEnd : end,
      note: period.note,
      openEnded: end === null,
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  if (windows.length === 0) return { status: AvailabilityStatusEnum.AVAILABLE, allDay: true, windows };
  const top = windows.reduce((worst, window) => (SEVERITY[window.status] > SEVERITY[worst.status] ? window : worst));
  const allDay = windows.some(
    (window) =>
      window.status === top.status &&
      window.start.getTime() <= day.getTime() &&
      window.end.getTime() >= dayEnd.getTime(),
  );
  return { status: top.status, allDay, windows };
}

export const isAway = (status: AvailabilityStatusEnum) =>
  status === AvailabilityStatusEnum.ON_LEAVE || status === AvailabilityStatusEnum.OUT_OF_OFFICE;
