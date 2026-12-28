'use client';

import { FaClipboardList } from 'react-icons/fa';
import { toast } from 'sonner';
import { EmptyState, Pill } from '@/components';
import PriorityBadge from '@/components/queue/priority-badge';
import DataTable from '@/components/tables/data-table';
import { PillVariantEnum, QueueEntryStatusEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import type { IQueueEntryRecord } from '@/interfaces';
import { useConfirm } from '@/providers/confirm.provider';
import { WaitingOrderCodes, WaitingRowActions, type WaitingActions } from './waiting-row';

interface QueueControls {
  call: (id: string) => Promise<unknown>;
  start: (id: string) => Promise<unknown>;
  complete: (id: string) => Promise<unknown>;
  skip: (id: string) => Promise<unknown>;
}

interface WaitingTabProps {
  entries: IQueueEntryRecord[];
  queue: QueueControls;
  onOpen: WaitingActions['onOpen'];
  onOrder: WaitingActions['onOrder'];
}

const attempt = async (work: () => Promise<unknown>, success: string, failure: string) => {
  try {
    await work();
    toast.success(success);
  } catch (err) {
    toast.error(extractErrorMessage(err, failure));
  }
};

/** Patients sent to the main laboratory, including lab-only walk-ins. */
export default function WaitingTab({ entries, queue, onOpen, onOrder }: WaitingTabProps) {
  const confirm = useConfirm();
  const actions: WaitingActions = {
    onOpen,
    onOrder,
    onCall: (e) => attempt(() => queue.call(e.id), 'Patient called', "Couldn't call — retry"),
    onStart: (e) =>
      attempt(
        async () => {
          if (e.status === QueueEntryStatusEnum.WAITING) await queue.call(e.id);
          await queue.start(e.id);
        },
        'Service started',
        "Couldn't start — retry",
      ),
    onComplete: (e) => attempt(() => queue.complete(e.id), 'Completed — next stage advanced', "Couldn't complete"),
    onSkip: async (e) => {
      const patient = e.visit?.patient;
      const confirmed = await confirm({
        title: `Skip ${patient ? `${patient.firstName} ${patient.lastName}` : 'this patient'}?`,
        confirmLabel: 'Skip',
      });
      if (confirmed) await attempt(() => queue.skip(e.id), 'Skipped', "Couldn't skip — retry");
    },
  };

  return (
    <DataTable
      caption="Waiting for lab"
      className="rounded-lg border border-line bg-surface-raised"
      rows={entries}
      rowKey={(e) => e.id}
      empty={<EmptyState message="Nobody waiting for lab" icon={FaClipboardList} />}
      columns={[
        {
          key: 'patient',
          header: 'Patient',
          cell: (e) => (
            <>
              <div className="text-sm font-medium text-ink">
                {e.visit?.patient ? `${e.visit.patient.firstName} ${e.visit.patient.lastName}` : '—'}
              </div>
              <div className="text-xs text-ink-muted">{e.visit?.patient?.mrn}</div>
              <PriorityBadge visit={e.visit} />
            </>
          ),
        },
        {
          key: 'orders',
          header: 'Orders',
          className: 'text-ink',
          cell: (e) => <WaitingOrderCodes visitId={e.visitId} />,
        },
        {
          key: 'sequence',
          header: 'Sequence',
          className: 'tabular-nums text-ink',
          cell: (e) => `#${e.sequenceNumber}`,
        },
        {
          key: 'status',
          header: 'Status',
          cell: (e) => (
            <Pill variant={e.status === QueueEntryStatusEnum.WAITING ? PillVariantEnum.WARNING : PillVariantEnum.INFO}>
              {e.status.replaceAll('_', ' ')}
            </Pill>
          ),
        },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (e) => <WaitingRowActions entry={e} actions={actions} />,
        },
      ]}
    />
  );
}
