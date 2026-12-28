'use client';

import { FaCalendarCheck } from 'react-icons/fa';
import { DataTable, EmptyState, RowAction } from '@/components';
import { roleLabel } from '@/data/users';
import { formatTimestamp } from '@/helpers/format';
import type { IAvailabilityWindow, IStaffCalendarRow } from '@/interfaces';
import AvailabilityPill from '../availability-pill';
import { periodLength } from './calendar-format';

interface CalendarListProps {
  rows: IStaffCalendarRow[];
  rangeText: string;
  onManage?: (row: IStaffCalendarRow) => void;
}

interface Entry {
  row: IStaffCalendarRow;
  period: IAvailabilityWindow;
}

/** Every busy, leave and out-of-office period in the range, earliest first. */
export default function CalendarList({ rows, rangeText, onManage }: CalendarListProps) {
  const entries: Entry[] = rows
    .flatMap((row) => row.periods.map((period) => ({ row, period })))
    .sort((a, b) => a.period.startsAt.localeCompare(b.period.startsAt));

  if (entries.length === 0) {
    return <EmptyState message={`Nobody is busy or away in ${rangeText}`} icon={FaCalendarCheck} />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
      <DataTable
        caption={`Busy and away periods, ${rangeText}`}
        rows={entries}
        rowKey={({ period }) => period.id}
        columns={[
          {
            key: 'staff',
            header: 'Staff',
            cell: ({ row }) => (
              <>
                <span className="font-medium text-ink">{row.username}</span>
                <span className="block text-xs text-ink-muted">
                  {roleLabel(row.role)} · {roleLabel(row.department)}
                </span>
              </>
            ),
          },
          { key: 'status', header: 'Status', cell: ({ period }) => <AvailabilityPill status={period.status} /> },
          {
            key: 'from',
            header: 'From',
            className: 'tabular-nums text-ink',
            cell: ({ period }) => formatTimestamp(period.startsAt),
          },
          {
            key: 'until',
            header: 'Until',
            className: 'tabular-nums text-ink',
            cell: ({ period }) => (period.endsAt ? formatTimestamp(period.endsAt) : '—'),
          },
          {
            key: 'length',
            header: 'Length',
            className: 'text-ink-muted',
            cell: ({ period }) => periodLength(period),
          },
          { key: 'note', header: 'Note', className: 'text-ink-muted', cell: ({ period }) => period.note ?? '—' },
          onManage && {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            cell: ({ row }) => <RowAction onClick={() => onManage(row)}>Manage</RowAction>,
          },
        ]}
      />
    </div>
  );
}
