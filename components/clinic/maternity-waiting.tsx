'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { FaBaby } from 'react-icons/fa';
import { Button, EmptyState, Pill } from '@/components';
import PriorityBadge from '@/components/queue/priority-badge';
import DataTable from '@/components/tables/data-table';
import { ButtonVariantEnum, DepartmentEnum, PillVariantEnum, QueueEntryStatusEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { toastPromise } from '@/helpers/toast';
import { useDepartmentQueue } from '@/hooks';
import type { IQueueEntryRecord } from '@/interfaces';
import { useConfirm } from '@/providers';

const minutesSince = (iso: string | Date) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));

/** Mothers and babies waiting for antenatal, birth, postnatal or immunization care; records are entered on the visit. */
export default function MaternityWaiting() {
  const { entries, call, skip } = useDepartmentQueue(DepartmentEnum.ANTENATAL);
  const confirm = useConfirm();

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Something went wrong — retry'));
    }
  };

  const confirmSkip = async (entry: IQueueEntryRecord) => {
    const patient = entry.visit?.patient;
    const ok = await confirm({
      title: patient ? `Skip ${patient.firstName} ${patient.lastName}?` : 'Skip this patient?',
      confirmLabel: 'Skip patient',
    });
    if (!ok) return;
    await toastPromise(skip(entry.id), {
      loading: 'Skipping…',
      success: 'Skipped',
      error: "Couldn't skip — retry",
    });
  };

  return (
    <DataTable
      caption="Waiting for this clinic"
      className="rounded-lg border border-line bg-surface-raised"
      rows={entries}
      rowKey={(entry) => entry.id}
      empty={<EmptyState message="Nobody waiting for this clinic" icon={FaBaby} />}
      columns={[
        {
          key: 'patient',
          header: 'Patient',
          cell: (entry) => {
            const patient = entry.visit?.patient;
            return (
              <>
                <div className="text-sm font-medium text-ink">
                  {patient ? `${patient.firstName} ${patient.lastName}` : '—'}
                </div>
                <div className="text-xs text-ink-muted">{patient?.mrn}</div>
                <PriorityBadge visit={entry.visit} />
              </>
            );
          },
        },
        {
          key: 'status',
          header: 'Status',
          cell: (entry) => (
            <Pill
              variant={entry.status === QueueEntryStatusEnum.WAITING ? PillVariantEnum.WARNING : PillVariantEnum.INFO}
            >
              {entry.status.replaceAll('_', ' ')}
            </Pill>
          ),
        },
        {
          key: 'waiting',
          header: 'Waiting',
          className: 'text-xs tabular-nums text-ink-muted',
          cell: (entry) => `${minutesSince(entry.createdAt)} min`,
        },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (entry) => (
            <div className="flex justify-end gap-2">
              {entry.status === QueueEntryStatusEnum.WAITING && (
                <Button
                  type="button"
                  variant={ButtonVariantEnum.SECONDARY}
                  onClick={() => void run(() => call(entry.id), 'Patient called')}
                >
                  Call
                </Button>
              )}
              <Link
                href={`/queue/${entry.visitId}`}
                className="inline-flex items-center rounded-lg bg-brand px-3 py-2 text-xs font-medium text-white"
              >
                Open visit
              </Link>
              <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={() => void confirmSkip(entry)}>
                Skip
              </Button>
            </div>
          ),
        },
      ]}
    />
  );
}
