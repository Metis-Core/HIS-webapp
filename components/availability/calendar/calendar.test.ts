import { describe, expect, it } from 'vitest';
import { AvailabilityStatusEnum } from '@/enum';
import type { IAvailabilityWindow } from '@/interfaces';
import { rangeFor, rangeLabel, shiftAnchor } from './calendar-range';
import { summariseDay } from './day-status';

const day = new Date(2026, 11, 28);
const at = (date: number, hour = 0, minute = 0) => new Date(2026, 11, date, hour, minute).toISOString();
const period = (status: AvailabilityStatusEnum, startsAt: string, endsAt: string | null): IAvailabilityWindow => ({
  id: `${status}-${startsAt}`,
  status,
  startsAt,
  endsAt,
  note: null,
});

describe('calendar ranges', () => {
  it('shows a Monday-to-Sunday week and steps a week at a time', () => {
    const week = rangeFor('week', new Date(2026, 11, 31));
    expect(week.days).toHaveLength(7);
    expect(week.from).toEqual(new Date(2026, 11, 28));
    expect(week.to).toEqual(new Date(2027, 0, 4));
    expect(rangeLabel('week', week)).toBe('28 Dec 2026 – 3 Jan 2027');
    expect(shiftAnchor('week', day, 1)).toEqual(new Date(2027, 0, 4));
  });

  it('shows every day of the month in the month and list views', () => {
    const month = rangeFor('month', new Date(2027, 1, 15));
    expect(month.days).toHaveLength(28);
    expect(month.to).toEqual(new Date(2027, 2, 1));
    expect(rangeLabel('list', rangeFor('list', day))).toBe('December 2026');
  });
});

describe('summariseDay', () => {
  it('treats a day with nothing planned as available all day', () => {
    expect(summariseDay([], day)).toEqual({ status: AvailabilityStatusEnum.AVAILABLE, allDay: true, windows: [] });
  });

  it('reports a short busy spell as part of the day, clipped to its times', () => {
    const summary = summariseDay([period(AvailabilityStatusEnum.BUSY, at(28, 9), at(28, 11, 30))], day);
    expect(summary.status).toBe(AvailabilityStatusEnum.BUSY);
    expect(summary.allDay).toBe(false);
    expect(summary.windows[0].end).toEqual(new Date(2026, 11, 28, 11, 30));
  });

  it('lets leave outrank busy and covers the whole day when leave has no end', () => {
    const summary = summariseDay(
      [
        period(AvailabilityStatusEnum.BUSY, at(28, 8), at(28, 9)),
        period(AvailabilityStatusEnum.ON_LEAVE, at(27, 0), null),
      ],
      day,
    );
    expect(summary.status).toBe(AvailabilityStatusEnum.ON_LEAVE);
    expect(summary.allDay).toBe(true);
    expect(summary.windows.map((w) => w.status)).toEqual([
      AvailabilityStatusEnum.ON_LEAVE,
      AvailabilityStatusEnum.BUSY,
    ]);
    expect(summary.windows[0].openEnded).toBe(true);
  });

  it('ignores periods that end exactly as the day starts', () => {
    expect(summariseDay([period(AvailabilityStatusEnum.OUT_OF_OFFICE, at(26), at(28))], day).status).toBe(
      AvailabilityStatusEnum.AVAILABLE,
    );
  });
});
