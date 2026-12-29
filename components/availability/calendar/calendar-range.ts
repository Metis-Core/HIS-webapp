import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameYear,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

export type CalendarView = 'day' | 'week' | 'month' | 'list';

export interface CalendarRange {
  /** Local midnight of the first day shown. */
  from: Date;
  /** Local midnight after the last day shown (exclusive). */
  to: Date;
  days: Date[];
}

const WEEK_STARTS_ON_MONDAY = { weekStartsOn: 1 } as const;

/** The days a view shows around `anchor`: one day, the Monday–Sunday week, or the calendar month (list view too). */
export function rangeFor(view: CalendarView, anchor: Date): CalendarRange {
  if (view === 'day') {
    const from = startOfDay(anchor);
    return { from, to: addDays(from, 1), days: [from] };
  }
  if (view === 'week') {
    const from = startOfWeek(anchor, WEEK_STARTS_ON_MONDAY);
    const to = addDays(from, 7);
    return { from, to, days: eachDayOfInterval({ start: from, end: addDays(to, -1) }) };
  }
  const from = startOfMonth(anchor);
  const to = startOfMonth(addMonths(anchor, 1));
  return { from, to, days: eachDayOfInterval({ start: from, end: addDays(to, -1) }) };
}

export function shiftAnchor(view: CalendarView, anchor: Date, step: 1 | -1): Date {
  if (view === 'day') return addDays(anchor, step);
  if (view === 'week') return addWeeks(anchor, step);
  return addMonths(anchor, step);
}

export function rangeLabel(view: CalendarView, range: CalendarRange): string {
  if (view === 'day') return format(range.from, 'EEEE d MMMM yyyy');
  if (view !== 'week') return format(range.from, 'MMMM yyyy');
  const last = addDays(range.to, -1);
  if (isSameMonth(range.from, last)) return `${format(range.from, 'd')} – ${format(last, 'd MMMM yyyy')}`;
  if (isSameYear(range.from, last)) return `${format(range.from, 'd MMM')} – ${format(last, 'd MMM yyyy')}`;
  return `${format(range.from, 'd MMM yyyy')} – ${format(last, 'd MMM yyyy')}`;
}
