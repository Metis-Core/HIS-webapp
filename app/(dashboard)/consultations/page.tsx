'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowRight, FaClipboardList, FaEye, FaPlay, FaPlus, FaStethoscope } from 'react-icons/fa';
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
import { toastPromise } from '@/helpers/toast';
import triageService from '@/helpers/triage.service';
import type { IConsultation, IQueueEntryRecord } from '@/interfaces';
import PriorityBadge from '@/components/queue/priority-badge';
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
  const { user } = useAuth();
  const confirm = useConfirm();
  const [tab, setTab] = useState<TabId>('waiting');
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

  const cancel = async (c: IConsultation) => {
    const ok = await confirm({
      title: c.patient
        ? `Cancel ${c.patient.firstName} ${c.patient.lastName}'s consultation?`
        : 'Cancel this consultation?',
      confirmLabel: 'Cancel consultation',
      cancelLabel: 'Keep consultation',
      danger: true,
    });
    if (!ok) return;
    await toastPromise(cancelConsultation(c.id, {}), {
      loading: 'Cancelling…',
      success: 'Consultation cancelled',
      error: "Couldn't cancel — retry",
    });
  };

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
      confirmLabel: 'Skip patient',
    });
    if (!ok) return;
    await toastPromise(skipEntry(entry.id), {
      loading: 'Skipping…',
      success: 'Skipped — next patient advanced',
      error: "Couldn't skip — retry",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        description="Doctor visits — chief complaint, assessment, diagnosis, plan. Order labs and prescriptions inline."
        action={
          <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={openAdd}>
            <FaPlus className="text-xs" />
            New consultation
          </Button>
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
          <p className="text-xs text-ink-muted">
            Tap <span className="font-semibold text-brand">Start</span> next to the patient at the top of the queue —
            the encounter opens instantly and you can document it.
          </p>
          <WaitingTable entries={waiting} onStart={startFromQueue} onSkip={skipFromQueue} />
        </>
      ) : (
        <>
          <p className="text-xs text-ink-muted">
            Click a row (or the <span className="font-semibold text-brand">Open</span> button) to enter the consultation
            workspace and fill in the encounter, labs and prescriptions.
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
              Couldn't load consultations. Check that the API is reachable and you're signed in — then refresh.
            </div>
          ) : consultations.length === 0 ? (
            <EmptyState
              message={search.trim() ? 'No consultations match your search' : 'No consultations yet'}
              icon={FaStethoscope}
              actionLabel={search.trim() ? undefined : 'Start consultation'}
              onAction={search.trim() ? undefined : openAdd}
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
                      return (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openDetail(c)}
                            aria-label={inProgress ? 'Continue consultation' : 'Open consultation'}
                            title={inProgress ? 'Continue documenting' : 'Open consultation'}
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ring-1 transition ${
                              inProgress
                                ? 'bg-primary text-white ring-primary hover:bg-primary-hover'
                                : 'bg-surface text-ink ring-line hover:bg-surface-raised'
                            }`}
                          >
                            <FaEye className="text-[11px]" />
                            {inProgress ? 'Continue' : 'Open'}
                            <FaArrowRight className="text-[10px]" />
                          </button>
                          {inProgress && (
                            <RowAction danger onClick={() => cancel(c)}>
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
    </div>
  );
}

function WaitingTable({
  entries,
  onStart,
  onSkip,
}: {
  entries: IQueueEntryRecord[];
  onStart: (e: IQueueEntryRecord) => void;
  onSkip: (e: IQueueEntryRecord) => void;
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
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (e) => (
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => onStart(e)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
              >
                <FaPlay className="text-[10px]" />
                Start
                <FaArrowRight className="text-[10px]" />
              </button>
              <button
                type="button"
                onClick={() => onSkip(e)}
                className="text-xs font-medium text-ink-muted hover:text-ink"
              >
                Skip
              </button>
            </div>
          ),
        },
      ]}
    />
  );
}
