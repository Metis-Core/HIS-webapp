'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowRight, FaBullhorn, FaClipboardList, FaEye, FaPlay, FaPlus, FaStethoscope } from 'react-icons/fa';
import { toast } from 'sonner';
import {
  Button,
  DataTable,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Pill,
  RowAction,
  Stats,
  Tabs,
} from '@/components';
import {
  ButtonVariantEnum,
  ConsultationStatusEnum,
  ConsultationTypeEnum,
  DepartmentEnum,
  PillVariantEnum,
  QueueEntryStatusEnum,
  StatVariantEnum,
  UserRoleEnum,
} from '@/enum';
import { useConsultations, useDepartmentQueue, useListTotal, usePagedSearch } from '@/hooks';
import consultationsService from '@/helpers/consultations.service';
import { extractErrorMessage } from '@/helpers/errors';
import { canActOnStage, roleInGroup } from '@/helpers/role-groups';
import { toastPromise } from '@/helpers/toast';
import triageService from '@/helpers/triage.service';
import type { IConsultation, IQueueEntryRecord } from '@/interfaces';
import { canEditConsultation } from '@/components/consultation/consultation-access';
import CancelConsultationModal from '@/components/consultation/encounter/cancel-consultation.modal';
import PriorityBadge from '@/components/queue/priority-badge';
import { departmentLabel } from '@/components/timeline/visit-format';
import { useAuth, useConfirm } from '@/providers';

type TabId = 'waiting' | 'all';

const statusVariant: Record<ConsultationStatusEnum, PillVariantEnum> = {
  [ConsultationStatusEnum.IN_PROGRESS]: PillVariantEnum.INFO,
  [ConsultationStatusEnum.COMPLETED]: PillVariantEnum.SUCCESS,
  [ConsultationStatusEnum.CANCELLED]: PillVariantEnum.DEFAULT,
};

const entryStatusVariant: Record<QueueEntryStatusEnum, PillVariantEnum> = {
  [QueueEntryStatusEnum.WAITING]: PillVariantEnum.WARNING,
  [QueueEntryStatusEnum.CALLED]: PillVariantEnum.INFO,
  [QueueEntryStatusEnum.IN_SERVICE]: PillVariantEnum.INFO,
  [QueueEntryStatusEnum.COMPLETED]: PillVariantEnum.SUCCESS,
  [QueueEntryStatusEnum.SKIPPED]: PillVariantEnum.DEFAULT,
  [QueueEntryStatusEnum.TRANSFERRED]: PillVariantEnum.DEFAULT,
};

export default function ConsultationsPage() {
  const router = useRouter();
  const { user, effectiveRole } = useAuth();
  const confirm = useConfirm();
  // Mirrors the API: only doctors and administrators open consultations; doctors and nurses work this queue.
  const canStart = roleInGroup(effectiveRole, 'PROVIDERS');
  const canWorkQueue = canActOnStage(effectiveRole, DepartmentEnum.OUTPATIENT_CLINIC);
  const [tab, setTab] = useState<TabId>('waiting');
  const [cancelling, setCancelling] = useState<IConsultation | null>(null);
  const { page, setPage, search, setSearch, debouncedSearch } = usePagedSearch();

  const {
    consultations,
    pagination,
    createConsultation,
    cancelConsultation,
    isLoading: consultationsLoading,
    error: consultationsError,
  } = useConsultations({ page, q: debouncedSearch });
  // Server-side counts across all consultations, not just the page on screen.
  const inProgressCount = useListTotal(
    consultationsService.buildListUrl({ status: ConsultationStatusEnum.IN_PROGRESS, limit: 1 }),
  );
  const completedCount = useListTotal(
    consultationsService.buildListUrl({ status: ConsultationStatusEnum.COMPLETED, limit: 1 }),
  );
  const allCount = useListTotal(consultationsService.buildListUrl({ limit: 1 }));

  const {
    entries: queueEntries,
    call: callEntry,
    start: startEntry,
    skip: skipEntry,
  } = useDepartmentQueue(DepartmentEnum.OUTPATIENT_CLINIC);
  // Patients already in service are on the In progress list, not here.
  const waiting = queueEntries.filter(
    (e) => e.status === QueueEntryStatusEnum.WAITING || e.status === QueueEntryStatusEnum.CALLED,
  );

  const stats = [
    {
      label: 'Waiting',
      value: waiting.length,
      icon: FaClipboardList,
      variant: StatVariantEnum.Amber,
    },
    { label: 'In progress', value: inProgressCount, icon: FaStethoscope, variant: StatVariantEnum.Blue },
    { label: 'Completed', value: completedCount, icon: FaStethoscope, variant: StatVariantEnum.Green },
    { label: 'Total', value: allCount, icon: FaStethoscope, variant: StatVariantEnum.Emerald },
  ];

  const openAdd = () => router.push('/consultations/new');
  const openDetail = (c: IConsultation) => router.push(`/consultations/${c.id}`);

  const cancel = async (c: IConsultation, reason: string | undefined) => {
    const { ok } = await toastPromise(cancelConsultation(c.id, { reason }), {
      loading: 'Cancelling…',
      success: 'Consultation cancelled',
      error: "Couldn't cancel — retry",
    });
    return ok;
  };

  const callFromQueue = (entry: IQueueEntryRecord) =>
    toastPromise(callEntry(entry.id), {
      loading: 'Calling patient…',
      success: 'Patient called',
      error: "Couldn't call — retry",
    });

  const startFromQueue = async (entry: IQueueEntryRecord) => {
    // Only doctors own a consultation (M-11); anyone else picks the doctor on the new-consultation form.
    if (user?.role !== UserRoleEnum.DOCTOR) {
      const patientId = entry.visit?.patient?.id ?? entry.visit?.patientId ?? '';
      router.push(`/consultations/new?patientId=${patientId}&visitId=${entry.visitId ?? ''}`);
      return;
    }
    try {
      if (entry.status === QueueEntryStatusEnum.WAITING) {
        await callEntry(entry.id);
      }
      await startEntry(entry.id);
      const patientId = entry.visit?.patient?.id ?? entry.visit?.patientId;
      if (!patientId) {
        toast.error('Missing patient on queue entry');
        return;
      }

      let chiefComplaint = 'To be documented';
      try {
        // Patient history comes back newest first, so the first row is the latest triage.
        const { items } = await triageService.findByPatient(patientId, { limit: 1 });
        const latest = items[0];
        if (latest?.chiefComplaint) chiefComplaint = latest.chiefComplaint;
      } catch {}

      const result = await toastPromise(
        createConsultation({
          patientId,
          visitId: entry.visitId ?? undefined,
          chiefComplaint,
          type: ConsultationTypeEnum.OUTPATIENT,
          department: DepartmentEnum.OUTPATIENT_CLINIC,
        }),
        {
          loading: 'Opening encounter…',
          success: 'Encounter started',
          error: "Couldn't start — retry",
        },
      );
      if (result.ok) router.push(`/consultations/${result.value.id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Couldn't start — retry"));
    }
  };

  const skipFromQueue = async (entry: IQueueEntryRecord) => {
    const patient = entry.visit?.patient;
    const ok = await confirm({
      title: patient ? `Skip ${patient.firstName} ${patient.lastName}?` : 'Skip this patient?',
      message:
        'They leave the waiting list without a consultation. If their visit has another stage, they are called there next.',
      confirmLabel: 'Skip patient',
    });
    if (!ok) return;
    await toastPromise(skipEntry(entry.id), {
      loading: 'Skipping…',
      success: ({ next }) =>
        next ? `Patient skipped and called to ${departmentLabel(next.department)}` : 'Patient skipped',
      error: "Couldn't skip — retry",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        description="Doctor visits — chief complaint, assessment, diagnosis, plan. Order labs and prescriptions inline."
        action={
          canStart ? (
            <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={openAdd}>
              <FaPlus className="text-xs" />
              New consultation
            </Button>
          ) : undefined
        }
      />

      <Stats items={stats} />

      <Tabs<TabId>
        tabs={[
          { id: 'waiting', label: `Waiting (${waiting.length})` },
          { id: 'all', label: 'All consultations' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'waiting' ? (
        <>
          {canStart ? (
            <p className="text-xs text-ink-muted">
              Tap <span className="font-semibold text-brand">Start</span> next to the patient at the top of the queue —
              the encounter opens instantly and you can document it.
            </p>
          ) : (
            canWorkQueue && (
              <p className="text-xs text-ink-muted">
                Click <span className="font-semibold text-brand">Call</span> to call a patient in for the doctor. Only
                doctors start consultations.
              </p>
            )
          )}
          <WaitingTable
            entries={waiting}
            showDoctor={effectiveRole !== UserRoleEnum.DOCTOR}
            onStart={canStart ? startFromQueue : undefined}
            onCall={!canStart && canWorkQueue ? callFromQueue : undefined}
            onSkip={canWorkQueue ? skipFromQueue : undefined}
          />
        </>
      ) : (
        <>
          <p className="text-xs text-ink-muted">
            {canStart ? (
              <>
                Click a row (or the <span className="font-semibold text-brand">Open</span> button) to enter the
                consultation workspace and fill in the encounter, labs and prescriptions.
              </>
            ) : (
              <>
                Click a row (or the <span className="font-semibold text-brand">Open</span> button) to read the
                consultation.
              </>
            )}
          </p>
          <Input
            className="max-w-sm"
            placeholder="Search patient / diagnosis / complaint"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {consultationsLoading ? (
            <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-raised p-6">
              <div className="h-4 w-40 animate-pulse rounded bg-line" />
              <div className="h-3 w-full animate-pulse rounded bg-line/70" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-line/70" />
              <div className="h-3 w-4/6 animate-pulse rounded bg-line/70" />
            </div>
          ) : consultationsError ? (
            <div className="rounded-lg border border-critical/40 bg-critical-soft p-4 text-sm text-critical">
              Couldn&apos;t load consultations. Check that the API is reachable and you&apos;re signed in — then
              refresh.
            </div>
          ) : consultations.length === 0 ? (
            <EmptyState
              message={search.trim() ? 'No consultations match your search' : 'No consultations yet'}
              icon={FaStethoscope}
              actionLabel={search.trim() || !canStart ? undefined : 'Start consultation'}
              onAction={search.trim() || !canStart ? undefined : openAdd}
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
              <DataTable
                rows={consultations}
                rowKey={(c) => c.id}
                onRowClick={openDetail}
                columns={[
                  {
                    key: 'patient',
                    header: 'Patient',
                    cell: (c) => (
                      <>
                        <div className="text-sm font-medium text-ink">
                          {c.patient ? `${c.patient.firstName} ${c.patient.lastName}` : '—'}
                        </div>
                        <div className="text-xs text-ink-muted">{c.patient?.mrn}</div>
                      </>
                    ),
                  },
                  { key: 'complaint', header: 'Chief complaint', className: 'text-ink', cell: (c) => c.chiefComplaint },
                  {
                    key: 'diagnosis',
                    header: 'Diagnosis',
                    className: 'text-ink-muted',
                    cell: (c) => c.diagnosis ?? '—',
                  },
                  {
                    key: 'type',
                    header: 'Type',
                    className: 'capitalize text-ink-muted',
                    cell: (c) => c.type.replaceAll('_', ' '),
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    cell: (c) => (
                      <Pill variant={statusVariant[c.status] ?? PillVariantEnum.DEFAULT}>
                        {c.status.replaceAll('_', ' ')}
                      </Pill>
                    ),
                  },
                  {
                    key: 'actions',
                    header: 'Actions',
                    align: 'right',
                    cell: (c) => {
                      const inProgress = c.status === ConsultationStatusEnum.IN_PROGRESS;
                      const editable = inProgress && canEditConsultation(effectiveRole, user?.id, c);
                      return (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openDetail(c)}
                            aria-label={editable ? 'Continue consultation' : 'Open consultation'}
                            title={editable ? 'Continue documenting' : 'Open consultation'}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ring-1 transition ${
                              editable
                                ? 'bg-primary text-white ring-primary hover:bg-primary-hover'
                                : 'bg-surface text-ink ring-line hover:bg-surface-raised'
                            }`}
                          >
                            <FaEye className="text-[11px]" />
                            {editable ? 'Continue' : 'Open'}
                            <FaArrowRight className="text-[10px]" />
                          </button>
                          {editable && (
                            <RowAction danger onClick={() => setCancelling(c)}>
                              Cancel
                            </RowAction>
                          )}
                        </div>
                      );
                    },
                  },
                ]}
              />
              <Pagination {...pagination} onPageChange={setPage} label="Consultation pages" />
            </div>
          )}
        </>
      )}

      <CancelConsultationModal
        open={Boolean(cancelling)}
        patientName={cancelling?.patient ? `${cancelling.patient.firstName} ${cancelling.patient.lastName}` : undefined}
        onConfirm={(reason) => (cancelling ? cancel(cancelling, reason) : Promise.resolve(false))}
        onClose={() => setCancelling(null)}
      />
    </div>
  );
}

function WaitingTable({
  entries,
  showDoctor,
  onStart,
  onCall,
  onSkip,
}: {
  entries: IQueueEntryRecord[];
  /** Doctors only see their own queue, so the column is for everyone else. */
  showDoctor: boolean;
  /** Each action is omitted for roles the API refuses. */
  onStart?: (e: IQueueEntryRecord) => void;
  onCall?: (e: IQueueEntryRecord) => void;
  onSkip?: (e: IQueueEntryRecord) => void;
}) {
  return (
    <DataTable
      className="rounded-lg border border-line bg-surface-raised"
      rows={entries}
      rowKey={(e) => e.id}
      empty={<EmptyState message="Nobody waiting for consultation" icon={FaClipboardList} />}
      columns={[
        {
          key: 'patient',
          header: 'Patient',
          cell: (e) => {
            // The department queue API already joins visit.patient.
            const patient = e.visit?.patient;
            return (
              <>
                <div className="text-sm font-medium text-ink">
                  {patient ? `${patient.firstName} ${patient.lastName}` : '—'}
                </div>
                <div className="text-xs text-ink-muted">{patient?.mrn}</div>
                <PriorityBadge visit={e.visit} />
              </>
            );
          },
        },
        {
          key: 'sequence',
          header: 'Sequence',
          className: 'tabular-nums text-ink',
          cell: (e) => `#${e.sequenceNumber}`,
        },
        showDoctor && {
          key: 'doctor',
          header: 'Doctor',
          className: 'text-ink',
          cell: (e) =>
            e.visit?.assignedDoctor?.username ? (
              `Dr ${e.visit.assignedDoctor.username}`
            ) : (
              <span className="text-ink-muted">Any doctor</span>
            ),
        },
        { key: 'priority', header: 'Priority', className: 'tabular-nums text-ink-muted', cell: (e) => e.priority },
        {
          key: 'status',
          header: 'Status',
          cell: (e) => (
            <Pill variant={entryStatusVariant[e.status] ?? PillVariantEnum.DEFAULT}>
              {e.status.replaceAll('_', ' ')}
            </Pill>
          ),
        },
        {
          key: 'waiting',
          header: 'Waiting',
          className: 'text-xs text-ink-muted tabular-nums',
          cell: (e) => {
            const waitedMin = Math.max(0, Math.round((Date.now() - new Date(e.createdAt).getTime()) / 60000));
            return `${waitedMin} min`;
          },
        },
        (onStart || onCall || onSkip) && {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (e) => (
            <div className="flex justify-end gap-3">
              {onStart && (
                <button
                  type="button"
                  onClick={() => onStart(e)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
                >
                  <FaPlay className="text-[10px]" />
                  Start
                  <FaArrowRight className="text-[10px]" />
                </button>
              )}
              {onCall && e.status === QueueEntryStatusEnum.WAITING && (
                <button
                  type="button"
                  onClick={() => onCall(e)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
                >
                  <FaBullhorn className="text-[10px]" />
                  Call
                </button>
              )}
              {onSkip && (
                <button
                  type="button"
                  onClick={() => onSkip(e)}
                  className="text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Skip
                </button>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
