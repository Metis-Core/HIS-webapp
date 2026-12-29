'use client';

import { useMemo } from 'react';
import { format, isSameDay, isWeekend } from 'date-fns';
import { FaBan } from 'react-icons/fa';
import { AvailabilityStatusEnum } from '@/enum';
import type { IStaffCalendarRow } from '@/interfaces';
import { AVAILABILITY_ACCENT, AVAILABILITY_CELL, AVAILABILITY_ICON, AVAILABILITY_LABEL } from '../availability-status';
import { describeDay, HATCHED, isNotWorking, windowTimes } from './calendar-format';
import { isAway, summariseDay, type DaySummary } from './day-status';
import { HEAD, StaffCells, StaffHeaderCells, type CalendarHeaders } from './staff-columns';

interface CalendarGridProps {
  rows: IStaffCalendarRow[];
  days: Date[];
  /** Month view: one small square per day. */
  compact: boolean;
  today: Date;
  headers: CalendarHeaders;
  onSelect?: (row: IStaffCalendarRow, day: Date) => void;
}

const MAX_WINDOWS = 2;

/** Staff down the side, days across the top, each cell coloured by that person's status for the day. */
export default function CalendarGrid({ rows, days, compact, today, headers, onSelect }: CalendarGridProps) {
  const summaries = useMemo(() => rows.map((row) => days.map((day) => summariseDay(row.periods, day))), [rows, days]);

  const dayTotals = days.map((_, d) =>
    rows.reduce(
      (totals, row, r) => {
        const { status } = summaries[r][d];
        if (isNotWorking(row) || isAway(status)) totals.away += 1;
        else if (status === AvailabilityStatusEnum.BUSY) totals.busy += 1;
        return totals;
      },
      { away: 0, busy: 0 },
    ),
  );

  return (
    <div className="max-h-[70vh] overflow-auto rounded-lg border border-line bg-surface-raised">
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">Staff availability by day</caption>
        <thead>
          <tr>
            <StaffHeaderCells headers={headers} />
            {days.map((day, d) => {
              const isToday = isSameDay(day, today);
              const { away, busy } = dayTotals[d];
              return (
                <th
                  key={day.toISOString()}
                  scope="col"
                  title={`${format(day, 'EEEE d MMMM')}: ${away} away, ${busy} busy`}
                  className={`${HEAD} z-20 text-center ${compact ? 'min-w-10 px-1' : 'min-w-36'}`}
                >
                  <span
                    className={`inline-flex flex-col items-center rounded-md px-1.5 py-0.5 ${isToday ? 'bg-brand text-white' : ''}`}
                  >
                    <span>{format(day, compact ? 'EEEEE' : 'EEE')}</span>
                    <span className="text-sm font-semibold normal-case tabular-nums">
                      {format(day, compact ? 'd' : 'd MMM')}
                    </span>
                  </span>
                  {!compact && (
                    <span className="mt-1 block text-[11px] font-normal normal-case tracking-normal">
                      {away + busy === 0
                        ? 'Everyone around'
                        : [away > 0 && `${away} away`, busy > 0 && `${busy} busy`].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={row.id}>
              <StaffCells row={row} />
              {days.map((day, d) => (
                <td
                  key={day.toISOString()}
                  className={`border-b border-line p-0.5 align-top ${
                    isSameDay(day, today) ? 'bg-brand-soft' : isWeekend(day) ? 'bg-surface' : ''
                  }`}
                >
                  <DayCell row={row} day={day} summary={summaries[r][d]} compact={compact} onSelect={onSelect} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface DayCellProps {
  row: IStaffCalendarRow;
  day: Date;
  summary: DaySummary;
  compact: boolean;
  onSelect?: (row: IStaffCalendarRow, day: Date) => void;
}

function DayCell({ row, day, summary, compact, onSelect }: DayCellProps) {
  const notWorking = isNotWorking(row);
  const label = describeDay(row, day, summary);
  const fill = notWorking
    ? HATCHED
    : AVAILABILITY_CELL[summary.allDay ? summary.status : AvailabilityStatusEnum.AVAILABLE];
  const Icon = notWorking ? FaBan : AVAILABILITY_ICON[summary.status];
  const quiet = !notWorking && summary.windows.length === 0;

  const body = compact ? (
    <span className={`relative flex h-9 w-full items-center justify-center rounded ${fill}`}>
      <Icon aria-hidden className={`h-3.5 w-3.5 ${quiet ? 'opacity-50' : ''}`} />
      {!notWorking && !summary.allDay && (
        <span
          aria-hidden
          className={`absolute inset-x-1 bottom-0.5 h-1 rounded-full ${AVAILABILITY_ACCENT[summary.status]}`}
        />
      )}
    </span>
  ) : (
    <span className={`flex min-h-14 w-full flex-col gap-1 rounded-md px-2 py-1.5 text-left text-xs ${fill}`}>
      {notWorking ? (
        <span className="flex items-center gap-1 font-medium">
          <FaBan aria-hidden className="h-3 w-3" /> Not working
        </span>
      ) : summary.allDay ? (
        <>
          <span className="flex items-center gap-1 font-medium">
            <Icon aria-hidden className="h-3 w-3" />
            {AVAILABILITY_LABEL[summary.status]}
          </span>
          {summary.windows.find((window) => window.status === summary.status)?.note && (
            <span className="truncate text-[11px] opacity-80">
              {summary.windows.find((window) => window.status === summary.status)?.note}
            </span>
          )}
        </>
      ) : (
        <>
          {summary.windows.slice(0, MAX_WINDOWS).map((window) => {
            const WindowIcon = AVAILABILITY_ICON[window.status];
            return (
              <span
                key={window.periodId}
                className={`flex items-center gap-1 rounded px-1 py-0.5 font-medium ${AVAILABILITY_CELL[window.status]}`}
              >
                <WindowIcon aria-hidden className="h-2.5 w-2.5 shrink-0" />
                <span className="truncate">
                  {AVAILABILITY_LABEL[window.status]} {windowTimes(window, day)}
                </span>
              </span>
            );
          })}
          {summary.windows.length > MAX_WINDOWS && (
            <span className="text-[11px] text-ink-muted">+{summary.windows.length - MAX_WINDOWS} more</span>
          )}
        </>
      )}
    </span>
  );

  return onSelect ? (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => onSelect(row, day)}
      className="block w-full rounded-md hover:ring-2 hover:ring-brand/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {body}
    </button>
  ) : (
    <span role="img" title={label} aria-label={label} className="block">
      {body}
    </span>
  );
}
