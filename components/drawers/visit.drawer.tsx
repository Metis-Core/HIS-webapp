'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { FaArrowRight } from 'react-icons/fa';
import Drawer from './drawer';
import Pill from '../pills/pill';
import PriorityBadge from '../queue/priority-badge';
import {
  DEPARTMENT_ICON,
  STAGE_STATUS_STYLE,
  VISIT_STATE_STYLE,
  VISIT_TYPE_LABEL,
  departmentLabel,
  doctorLabel,
  stageTime,
  visitPurpose,
  visitState,
} from '../timeline/visit-format';
import { QueueEntryStatusEnum } from '@/enum';
import { DepartmentEnum } from '@/enum/queue.enum';
import { formatDuration } from '@/data/queue';
import { extractErrorMessage } from '@/helpers/errors';
import { formatDay, formatTimestamp } from '@/helpers/format';
import { canOpenRoute } from '@/helpers/route-access';
import { useVisitTimeline } from '@/hooks/visits.hook';
import type { IVisitRecord, IVisitTimelineStage } from '@/interfaces';
import { useAuth } from '@/providers';

type VisitDrawerProps = {
  visit: IVisitRecord | null;
  onClose: () => void;
};

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{children}</dd>
    </div>
  );
}

/** One visit's care pathway: every stage with its times, waits and who handled it. */
export default function VisitDrawer({ visit, onClose }: VisitDrawerProps) {
  return (
    <Drawer
      open={visit !== null}
      onClose={onClose}
      title={visit ? `Visit on ${formatDay(visit.createdAt)}` : 'Visit'}
      width="w-[560px]"
    >
      {visit && <VisitDetails visit={visit} />}
    </Drawer>
  );
}

function VisitDetails({ visit }: { visit: IVisitRecord }) {
  const { effectiveRole } = useAuth();
  const { timeline, isLoading, error } = useVisitTimeline(visit.id);
  const state = visitState(visit);
  const status = VISIT_STATE_STYLE[state];
  const purpose = visitPurpose(visit);
  const stages = timeline?.stages ?? [];
  const total = timeline?.totalSeconds;

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 rounded-lg border border-line bg-surface p-4">
        <Detail label="Checked in">{formatTimestamp(visit.createdAt)}</Detail>
        <Detail label="Status">
          <Pill variant={status.variant} icon={<status.icon aria-hidden className="text-[10px]" />}>
            {status.label}
          </Pill>
        </Detail>
        <Detail label="Visit for">
          {purpose.length > 0 ? purpose.join(', ') : 'Not recorded'}
          <span className="block text-xs text-ink-muted">{VISIT_TYPE_LABEL[visit.visitType] ?? visit.visitType}</span>
          <PriorityBadge visit={visit} />
        </Detail>
        <Detail label="Doctor">{doctorLabel(visit) ?? '—'}</Detail>
        {total !== null && total !== undefined && (
          <Detail label={state === 'in_progress' ? 'Time so far' : 'Total time'}>{formatDuration(total)}</Detail>
        )}
      </dl>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">Care pathway</h3>
          <p className="text-xs text-ink-muted">Each stage in order, how long the patient waited and who saw them.</p>
        </div>
        {isLoading ? (
          <div className="flex flex-col gap-2" aria-busy>
            <div className="h-12 animate-pulse rounded-lg bg-line/60" />
            <div className="h-12 animate-pulse rounded-lg bg-line/60" />
          </div>
        ) : error ? (
          <p role="alert" className="rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical">
            Couldn&apos;t load the care pathway. {extractErrorMessage(error)}
          </p>
        ) : stages.length === 0 ? (
          <p className="text-sm text-ink-muted">No stages recorded for this visit.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-line rounded-lg border border-line">
            {stages.map((stage) => (
              <StageRow key={stage.entryId} stage={stage} visitStart={visit.createdAt} />
            ))}
          </ol>
        )}
      </section>

      {canOpenRoute(effectiveRole, '/queue') && (
        <Link
          href={`/queue/${visit.id}`}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand hover:underline"
        >
          Open the full visit page <FaArrowRight aria-hidden className="text-xs" />
        </Link>
      )}
    </div>
  );
}

function StageRow({ stage, visitStart }: { stage: IVisitTimelineStage; visitStart: Date | string }) {
  const status = STAGE_STATUS_STYLE[stage.status];
  const Icon = DEPARTMENT_ICON[stage.department];
  const at = (value: string | null) => (value ? stageTime(value, visitStart) : null);
  const reception = stage.department === DepartmentEnum.RECEPTION;
  const waiting = stage.status === QueueEntryStatusEnum.WAITING || stage.status === QueueEntryStatusEnum.CALLED;
  const inService = stage.status === QueueEntryStatusEnum.IN_SERVICE;

  const times = reception
    ? [at(stage.completedAt) && `Checked in ${at(stage.completedAt)}`]
    : [
        at(stage.readyAt) && `Ready ${at(stage.readyAt)}`,
        at(stage.startedAt) && `Started ${at(stage.startedAt)}`,
        at(stage.completedAt) &&
          `${stage.status === QueueEntryStatusEnum.SKIPPED ? 'Skipped' : 'Finished'} ${at(stage.completedAt)}`,
      ];
  const durations = reception
    ? []
    : [
        stage.waitSeconds !== null && `${waiting ? 'Waiting' : 'Waited'} ${formatDuration(stage.waitSeconds)}`,
        stage.serviceSeconds !== null &&
          `${inService ? 'In service for' : 'Seen for'} ${formatDuration(stage.serviceSeconds)}`,
      ];
  const handledBy = stage.servedByName ? `${reception ? 'By' : 'Handled by'} ${stage.servedByName}` : null;
  const details = [...durations, handledBy].filter(Boolean).join(' · ');

  return (
    <li className="flex gap-3 px-4 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-ink-muted ring-1 ring-line">
        <Icon aria-hidden className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-ink">
            {departmentLabel(stage.department)}
            {stage.review && <span className="ml-2 text-xs font-normal text-info">Doctor review</span>}
          </p>
          <Pill variant={status.variant} icon={<status.icon aria-hidden className="text-[10px]" />}>
            {status.label}
          </Pill>
        </div>
        <p className="mt-1 text-xs tabular-nums text-ink-muted">
          {times.filter(Boolean).join(' · ') || 'Not reached yet'}
        </p>
        {details && <p className="text-xs tabular-nums text-ink-muted">{details}</p>}
      </div>
    </li>
  );
}
