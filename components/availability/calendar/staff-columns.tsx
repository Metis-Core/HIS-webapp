import type { ReactNode } from 'react';
import { roleLabel } from '@/data/users';
import type { IStaffCalendarRow } from '@/interfaces';

export interface CalendarHeaders {
  staff: ReactNode;
  role: ReactNode;
  department: ReactNode;
}

export const HEAD =
  'sticky top-0 border-b border-line bg-surface px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-ink-muted';

/** The frozen Staff column plus Role and Department, shared by the grid and timeline views. */
export function StaffHeaderCells({ headers }: { headers: CalendarHeaders }) {
  return (
    <>
      <th scope="col" className={`${HEAD} left-0 z-30 min-w-44 border-r`}>
        {headers.staff}
      </th>
      <th scope="col" className={`${HEAD} z-20 min-w-28`}>
        {headers.role}
      </th>
      <th scope="col" className={`${HEAD} z-20 min-w-32 border-r`}>
        {headers.department}
      </th>
    </>
  );
}

export function StaffCells({ row }: { row: IStaffCalendarRow }) {
  return (
    <>
      <th
        scope="row"
        className="sticky left-0 z-10 border-r border-b border-line bg-surface-raised px-3 py-2 text-left align-middle"
      >
        <span className="block max-w-44 truncate font-medium text-ink">{row.username}</span>
        {row.accountStatus !== 'active' && (
          <span className="block text-[11px] font-normal text-ink-muted">{roleLabel(row.accountStatus)}</span>
        )}
      </th>
      <td className="border-b border-line px-3 py-2 align-middle text-xs text-ink-muted">{roleLabel(row.role)}</td>
      <td className="border-r border-b border-line px-3 py-2 align-middle text-xs text-ink-muted">
        {roleLabel(row.department)}
      </td>
    </>
  );
}

/** A column title with its spreadsheet-style filter. */
export function FilterHeader({ title, filter }: { title: string; filter: ReactNode }) {
  return (
    <span className="flex items-center justify-between gap-2">
      {title}
      {filter}
    </span>
  );
}
