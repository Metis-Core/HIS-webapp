'use client';

import { differenceInMinutes, format, isSameDay } from 'date-fns';
import type { CSSProperties } from 'react';
import type { IStaffCalendarRow } from '@/interfaces';
import { AVAILABILITY_CELL, AVAILABILITY_EDGE, AVAILABILITY_ICON, AVAILABILITY_LABEL } from '../availability-status';
import { describeDay, HATCHED, isNotWorking, windowTimes } from './calendar-format';
import { summariseDay } from './day-status';
import { HEAD, StaffCells, StaffHeaderCells, type CalendarHeaders } from './staff-columns';

interface DayTimelineProps {
  rows: IStaffCalendarRow[];
  day: Date;
  now: Date;
  headers: CalendarHeaders;
  onSelect?: (row: IStaffCalendarRow, day: Date) => void;
}

const DAY_MINUTES = 24 * 60;
const HOUR_MARKS = [0, 3, 6, 9, 12, 15, 18, 21];
const HOUR_LINES: CSSProperties = {
  backgroundImage: 'repeating-linear-gradient(to right, var(--line) 0 1px, transparent 1px calc(100% / 24))',
};

const percentOf = (day: Date, value: Date) => (differenceInMinutes(value, day) / DAY_MINUTES) * 100;

/** One day hour by hour: a bar for every busy or away spell, and a line at the current time. */
export default function DayTimeline({ rows, day, now, headers, onSelect }: DayTimelineProps) {
  const nowAt = isSameDay(day, now) ? percentOf(day, now) : null;

  return (
    <div className="max-h-[70vh] overflow-auto rounded-lg border border-line bg-surface-raised">
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">Staff availability on {format(day, 'EEEE d MMMM yyyy')}</caption>
        <thead>
          <tr>
            <StaffHeaderCells headers={headers} />
            <th scope="col" className={`${HEAD} z-20 min-w-[40rem]`}>
              <span className="relative block h-4">
                {HOUR_MARKS.map((hour) => (
                  <span
                    key={hour}
                    className={`absolute tabular-nums normal-case ${hour === 0 ? '' : '-translate-x-1/2'}`}
                    style={{ left: `${(hour / 24) * 100}%` }}
                  >
                    {String(hour).padStart(2, '0')}:00
                  </span>
                ))}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const summary = summariseDay(row.periods, day);
            const label = describeDay(row, day, summary);
            const notWorking = isNotWorking(row);
            const track = (
              <span
                className={`relative block h-10 w-full rounded-md ${notWorking ? HATCHED : 'bg-normal-soft'}`}
                style={notWorking ? undefined : HOUR_LINES}
              >
                {!notWorking &&
                  summary.windows.map((window) => {
                    const left = percentOf(day, window.start);
                    const width = Math.max(percentOf(day, window.end) - left, 0.75);
                    const Icon = AVAILABILITY_ICON[window.status];
                    return (
                      <span
                        key={window.periodId}
                        className={`absolute inset-y-1 flex items-center gap-1 overflow-hidden rounded border-l-4 px-1.5 text-[11px] font-medium ${AVAILABILITY_CELL[window.status]} ${AVAILABILITY_EDGE[window.status]}`}
                        style={{ left: `${left}%`, width: `${width}%` }}
                      >
                        <Icon aria-hidden className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {AVAILABILITY_LABEL[window.status]} {windowTimes(window, day)}
                        </span>
                      </span>
                    );
                  })}
                {nowAt !== null && (
                  <span aria-hidden className="absolute inset-y-0 w-0.5 bg-brand" style={{ left: `${nowAt}%` }} />
                )}
              </span>
            );
            return (
              <tr key={row.id}>
                <StaffCells row={row} />
                <td className="border-b border-line px-3 py-1.5 align-middle">
                  {onSelect ? (
                    <button
                      type="button"
                      title={label}
                      aria-label={label}
                      onClick={() => onSelect(row, day)}
                      className="block w-full rounded-md hover:ring-2 hover:ring-brand/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      {track}
                    </button>
                  ) : (
                    <span role="img" title={label} aria-label={label} className="block">
                      {track}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
