'use client';

import { useState } from 'react';
import { FaHistory } from 'react-icons/fa';
import VisitDrawer from '@/components/drawers/visit.drawer';
import Pill from '@/components/pills/pill';
import PriorityBadge from '@/components/queue/priority-badge';
import EmptyState from '@/components/state/empty.state';
import DataTable, { type DataTableColumn } from '@/components/tables/data-table';
import Pagination from '@/components/tables/pagination';
import type { VisitTypeEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { formatTimestamp } from '@/helpers/format';
import { PAGE_SIZE } from '@/helpers/pagination';
import { useUrlPage } from '@/hooks/use-url-page';
import { useVisits } from '@/hooks/visits.hook';
import type { IVisitRecord } from '@/interfaces';
import {
  VISIT_STATE_STYLE,
  VISIT_TYPE_LABEL,
  currentStage,
  departmentLabel,
  doctorLabel,
  visitPurpose,
  visitState,
  visitedDepartments,
  type VisitState,
} from './visit-format';

interface PatientTimelineProps {
  patientId: string;
  /** Only visits of this type, e.g. those checked in as appointments. */
  visitType?: VisitTypeEnum;
  emptyMessage?: string;
}

const EDGE: Record<VisitState, string> = {
  in_progress: 'bg-info',
  completed: 'bg-normal',
  cancelled: 'bg-line',
  no_show: 'bg-watch',
};

const columns: DataTableColumn<IVisitRecord>[] = [
  {
    key: 'date',
    header: 'Date',
    className: 'relative whitespace-nowrap tabular-nums text-ink',
    cell: (visit) => (
      <>
        <span aria-hidden className={`absolute inset-y-0 left-0 w-0.5 ${EDGE[visitState(visit)]}`} />
        {formatTimestamp(visit.createdAt)}
      </>
    ),
  },
  {
    key: 'purpose',
    header: 'Visit for',
    cell: (visit) => {
      const purpose = visitPurpose(visit);
      return (
        <>
          <p className="text-ink">{purpose.length > 0 ? purpose.join(', ') : 'Not recorded'}</p>
          <p className="text-xs text-ink-muted">{VISIT_TYPE_LABEL[visit.visitType] ?? visit.visitType}</p>
          <PriorityBadge visit={visit} />
        </>
      );
    },
  },
  {
    key: 'status',
    header: 'Status',
    cell: (visit) => {
      const state = visitState(visit);
      const style = VISIT_STATE_STYLE[state];
      const now = state === 'in_progress' ? currentStage(visit.queueEntries) : null;
      return (
        <>
          <Pill variant={style.variant} icon={<style.icon aria-hidden className="text-[10px]" />}>
            {style.label}
          </Pill>
          {now && <p className="mt-1 text-xs text-ink-muted">Now at {departmentLabel(now.department)}</p>}
        </>
      );
    },
  },
  {
    key: 'doctor',
    header: 'Doctor',
    className: 'text-ink',
    cell: (visit) => doctorLabel(visit) ?? <span className="text-ink-muted">—</span>,
  },
  {
    key: 'departments',
    header: 'Departments visited',
    className: 'text-ink',
    cell: (visit) => {
      const departments = visitedDepartments(visit.queueEntries);
      return departments.length > 0 ? (
        departments.map(departmentLabel).join(' → ')
      ) : (
        <span className="text-ink-muted">—</span>
      );
    },
  },
];

/** A patient's visits, newest first; clicking one opens its care pathway. */
export default function PatientTimeline({
  patientId,
  visitType,
  emptyMessage = 'No visits recorded for this patient yet.',
}: PatientTimelineProps) {
  const [page, setPage] = useUrlPage('visitsPage');
  const [selected, setSelected] = useState<IVisitRecord | null>(null);
  const { visits, pagination, isLoading, isValidating, error } = useVisits({
    patientId,
    visitType,
    page,
    limit: PAGE_SIZE,
  });

  if (visits.length === 0) {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-raised p-5" aria-busy>
          <div className="h-4 w-48 animate-pulse rounded bg-line" />
          <div className="h-3 w-full animate-pulse rounded bg-line/70" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-line/70" />
        </div>
      );
    }
    if (error) {
      return (
        <p role="alert" className="rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical">
          Couldn&apos;t load visits. {extractErrorMessage(error)}
        </p>
      );
    }
    return <EmptyState message={emptyMessage} icon={FaHistory} />;
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
        <DataTable
          caption="Visits, newest first"
          rows={visits}
          rowKey={(visit) => visit.id}
          columns={columns}
          onRowClick={setSelected}
        />
        <Pagination {...pagination} loading={isValidating} onPageChange={setPage} label="Visit pages" />
      </div>
      <VisitDrawer visit={selected} onClose={() => setSelected(null)} />
    </>
  );
}
