'use client';

import { useEffect, useMemo, useState } from 'react';
import { format, isBefore, startOfDay } from 'date-fns';
import { FaChevronLeft, FaChevronRight, FaUserClock } from 'react-icons/fa';
import { Button, EmptyState, Pagination, Toggle } from '@/components';
import Segmented from '@/components/inputs/segmented';
import { roleLabel } from '@/data/users';
import { AvailabilityStatusEnum, ButtonVariantEnum, DepartmentEnum, UserRoleEnum } from '@/enum';
import { useAvailabilityCalendar, useDebouncedValue, useStaffAvailability, useUrlPage } from '@/hooks';
import type { IStaffCalendarRow } from '@/interfaces';
import AvailabilityDrawer from '../availability.drawer';
import { AVAILABILITY_LABEL } from '../availability-status';
import CalendarGrid from './calendar-grid';
import CalendarLegend from './calendar-legend';
import CalendarList from './calendar-list';
import { rangeFor, rangeLabel, shiftAnchor, type CalendarView } from './calendar-range';
import ColumnFilter, { type FilterOption } from './column-filter';
import DayTimeline from './day-timeline';
import { FilterHeader, type CalendarHeaders } from './staff-columns';

const ROWS_PER_PAGE = 50;
const MINUTE_MS = 60_000;

const VIEWS: { value: CalendarView; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'list', label: 'List' },
];

const ROLE_OPTIONS: FilterOption[] = Object.values(UserRoleEnum).map((role) => ({
  value: role,
  label: roleLabel(role),
}));
const DEPARTMENT_OPTIONS: FilterOption[] = Object.values(DepartmentEnum).map((department) => ({
  value: department,
  label: roleLabel(department),
}));
const STATUS_OPTIONS: FilterOption[] = Object.values(AvailabilityStatusEnum).map((status) => ({
  value: status,
  label: status === AvailabilityStatusEnum.AVAILABLE ? 'Available (nothing planned)' : AVAILABILITY_LABEL[status],
}));

/** Re-renders every minute so "today" and the timeline's current-time line stay right. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), MINUTE_MS);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

interface Selection {
  row: IStaffCalendarRow;
  /** yyyy-mm-dd to start planning from, when the chosen day is today or later. */
  day?: string;
}

/** Who is around and who is away, by day, week or month; administrators click a cell to plan or change it. */
export default function AvailabilityCalendar({ canManage }: { canManage: boolean }) {
  const now = useNow();
  const [view, setView] = useState<CalendarView>('week');
  const [anchor, setAnchor] = useState(() => new Date());
  const [page, setPage] = useUrlPage('calendarPage');
  const [staff, setStaff] = useState<FilterOption[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [staffTerm, setStaffTerm] = useState('');
  const staffSearch = useDebouncedValue(staffTerm.trim(), 300);
  const [selection, setSelection] = useState<Selection | null>(null);

  const range = useMemo(() => rangeFor(view, anchor), [view, anchor]);
  const rangeText = rangeLabel(view, range);

  const { rows, pagination, isLoading } = useAvailabilityCalendar({
    from: range.from.toISOString(),
    to: range.to.toISOString(),
    userIds: staff.map((option) => option.value),
    roles: roles as UserRoleEnum[],
    departments: departments as DepartmentEnum[],
    statuses: statuses as AvailabilityStatusEnum[],
    includeInactive: includeInactive || undefined,
    page,
    limit: ROWS_PER_PAGE,
  });

  const { staff: matches } = useStaffAvailability({
    search: staffSearch || undefined,
    includeInactive: true,
    limit: 50,
  });
  const staffOptions: FilterOption[] = [
    ...staff,
    ...matches
      .filter((member) => !staff.some((option) => option.value === member.id))
      .map((member) => ({ value: member.id, label: member.username })),
  ];

  const refilter =
    <T,>(apply: (value: T) => void) =>
    (value: T) => {
      apply(value);
      setPage(1);
    };

  const headers: CalendarHeaders = {
    staff: (
      <FilterHeader
        title="Staff"
        filter={
          <ColumnFilter
            label="Staff"
            options={staffOptions}
            selected={staff.map((option) => option.value)}
            onChange={refilter((ids: string[]) =>
              setStaff(ids.map((id) => staffOptions.find((option) => option.value === id) ?? { value: id, label: id })),
            )}
            onSearch={setStaffTerm}
          />
        }
      />
    ),
    role: (
      <FilterHeader
        title="Role"
        filter={<ColumnFilter label="Role" options={ROLE_OPTIONS} selected={roles} onChange={refilter(setRoles)} />}
      />
    ),
    department: (
      <FilterHeader
        title="Department"
        filter={
          <ColumnFilter
            label="Department"
            options={DEPARTMENT_OPTIONS}
            selected={departments}
            onChange={refilter(setDepartments)}
          />
        }
      />
    ),
  };

  const today = startOfDay(now);
  const select = canManage
    ? (row: IStaffCalendarRow, day?: Date) =>
        setSelection({ row, day: day && !isBefore(day, today) ? format(day, 'yyyy-MM-dd') : undefined })
    : undefined;
  const filtered = staff.length + roles.length + departments.length + statuses.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4 rounded-lg border border-line bg-surface-raised p-4">
        <Segmented label="View" options={VIEWS} value={view} onChange={setView} />
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-ink-muted">Dates</span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant={ButtonVariantEnum.SECONDARY}
              aria-label="Earlier"
              onClick={() => setAnchor((value) => shiftAnchor(view, value, -1))}
            >
              <FaChevronLeft aria-hidden />
            </Button>
            <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={() => setAnchor(new Date())}>
              Today
            </Button>
            <Button
              type="button"
              variant={ButtonVariantEnum.SECONDARY}
              aria-label="Later"
              onClick={() => setAnchor((value) => shiftAnchor(view, value, 1))}
            >
              <FaChevronRight aria-hidden />
            </Button>
            <input
              type="date"
              aria-label="Go to date"
              value={format(anchor, 'yyyy-MM-dd')}
              onChange={(event) => event.target.value && setAnchor(new Date(`${event.target.value}T00:00:00`))}
              className="rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-4">
          <ColumnFilter
            label="Status"
            buttonLabel="Status"
            options={STATUS_OPTIONS}
            selected={statuses}
            onChange={refilter(setStatuses)}
          />
          <Toggle
            checked={includeInactive}
            onChange={refilter(setIncludeInactive)}
            label="Include accounts that aren't active"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink" aria-live="polite">
          {rangeText}
        </h3>
        <CalendarLegend />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          message={isLoading ? 'Loading…' : filtered ? 'No staff match these filters' : 'No staff to show'}
          icon={FaUserClock}
        />
      ) : view === 'list' ? (
        <CalendarList rows={rows} rangeText={rangeText} onManage={select && ((row) => select(row))} />
      ) : view === 'day' ? (
        <DayTimeline rows={rows} day={range.from} now={now} headers={headers} onSelect={select} />
      ) : (
        <CalendarGrid
          rows={rows}
          days={range.days}
          compact={view === 'month'}
          today={today}
          headers={headers}
          onSelect={select}
        />
      )}
      {rows.length > 0 && (
        <Pagination {...pagination} loading={isLoading} onPageChange={setPage} label="Staff calendar pages" />
      )}

      {canManage && (
        <AvailabilityDrawer
          key={selection ? `${selection.row.id}-${selection.day ?? 'now'}` : 'closed'}
          open={Boolean(selection)}
          onClose={() => setSelection(null)}
          userId={selection?.row.id}
          name={selection?.row.username}
          defaultDay={selection?.day}
        />
      )}
    </div>
  );
}
