'use client';

import { useState } from 'react';
import { FaPlus, FaStethoscope, FaTrash } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { Button, EmptyState, Pagination, Pill, Stats, Tabs, WalkInCheckIn } from '@/components';
import TriageDrawer from '@/components/drawers/triage.drawer';
import DataTable, { RowAction } from '@/components/tables/data-table';
import {
  ButtonVariantEnum,
  DepartmentEnum,
  ModalDrawerModeEnum,
  PillVariantEnum,
  QueueEntryStatusEnum,
  StatVariantEnum,
  TriageAcuityEnum,
  TriageStatusEnum,
} from '@/enum';
import { useDepartmentQueue, useListTotal, useTriage, useUrlPage } from '@/hooks';
import triageService from '@/helpers/triage.service';
import { extractErrorMessage } from '@/helpers/errors';
import { toastPromise } from '@/helpers/toast';
import type { ICreateTriageDto, IQueueEntryRecord, ITriage, IUpdateTriageDto } from '@/interfaces';
import { canActOnStage, roleInGroup } from '@/helpers/role-groups';
import { useAuth } from '@/providers';
import { useConfirm } from '@/providers/confirm.provider';
import PriorityBadge from '@/components/queue/priority-badge';

type TabId = 'waiting' | 'all';

const patientName = (entry: IQueueEntryRecord) =>
  entry.visit?.patient ? `${entry.visit.patient.firstName} ${entry.visit.patient.lastName}` : null;

const acuityVariant: Record<TriageAcuityEnum, PillVariantEnum> = {
  [TriageAcuityEnum.LEVEL_1]: PillVariantEnum.DANGER,
  [TriageAcuityEnum.LEVEL_2]: PillVariantEnum.DANGER,
  [TriageAcuityEnum.LEVEL_3]: PillVariantEnum.WARNING,
  [TriageAcuityEnum.LEVEL_4]: PillVariantEnum.INFO,
  [TriageAcuityEnum.LEVEL_5]: PillVariantEnum.SUCCESS,
};

const statusVariant: Record<TriageStatusEnum, PillVariantEnum> = {
  [TriageStatusEnum.WAITING]: PillVariantEnum.WARNING,
  [TriageStatusEnum.IN_PROGRESS]: PillVariantEnum.INFO,
  [TriageStatusEnum.COMPLETED]: PillVariantEnum.SUCCESS,
  [TriageStatusEnum.REFERRED]: PillVariantEnum.INFO,
  [TriageStatusEnum.LEFT_WITHOUT_BEING_SEEN]: PillVariantEnum.DANGER,
  [TriageStatusEnum.CANCELLED]: PillVariantEnum.DEFAULT,
};

const queueStatusVariant: Record<QueueEntryStatusEnum, PillVariantEnum> = {
  [QueueEntryStatusEnum.WAITING]: PillVariantEnum.WARNING,
  [QueueEntryStatusEnum.CALLED]: PillVariantEnum.INFO,
  [QueueEntryStatusEnum.IN_SERVICE]: PillVariantEnum.INFO,
  [QueueEntryStatusEnum.COMPLETED]: PillVariantEnum.SUCCESS,
  [QueueEntryStatusEnum.SKIPPED]: PillVariantEnum.DEFAULT,
  [QueueEntryStatusEnum.TRANSFERRED]: PillVariantEnum.DEFAULT,
};

export default function TriageWorkspace() {
  const { effectiveRole } = useAuth();
  const confirm = useConfirm();
  const canCheckIn = roleInGroup(effectiveRole, 'CHECK_IN_STAFF');
  // Mirrors the API: clinical staff call and start triage; only reception and administrators remove a patient.
  const canStartTriage = canActOnStage(effectiveRole, DepartmentEnum.TRIAGE);
  const canRemove = roleInGroup(effectiveRole, 'RECEPTION');
  const [tab, setTab] = useState<TabId>('waiting');
  const [drawerMode, setDrawerMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selected, setSelected] = useState<ITriage | null>(null);
  const [prefillFromQueue, setPrefillFromQueue] = useState<IQueueEntryRecord | null>(null);

  const { entries, call, start, remove, mutate: refreshQueue } = useDepartmentQueue(DepartmentEnum.TRIAGE);
  const [page, setPage] = useUrlPage('triagePage');
  const { triages, pagination, createTriage, updateTriage } = useTriage({ page });
  // Server-side counts over all triage records, not just this page.
  const level1Count = useListTotal(triageService.buildListUrl({ acuity: TriageAcuityEnum.LEVEL_1, limit: 1 }));
  const level2Count = useListTotal(triageService.buildListUrl({ acuity: TriageAcuityEnum.LEVEL_2, limit: 1 }));
  const referredCount = useListTotal(triageService.buildListUrl({ status: TriageStatusEnum.REFERRED, limit: 1 }));

  const stats = [
    {
      label: 'Waiting in queue',
      value: entries.filter((e) => e.status === QueueEntryStatusEnum.WAITING).length,
      icon: FaStethoscope,
      variant: StatVariantEnum.Amber,
    },
    {
      label: 'In service',
      value: entries.filter((e) => e.status === QueueEntryStatusEnum.IN_SERVICE).length,
      icon: FaStethoscope,
      variant: StatVariantEnum.Blue,
    },
    {
      label: 'Critical (L1-L2)',
      value: level1Count + level2Count,
      icon: FaStethoscope,
      variant: StatVariantEnum.Amber,
    },
    { label: 'Referred', value: referredCount, icon: FaStethoscope, variant: StatVariantEnum.Emerald },
  ];

  const openAdd = () => {
    setSelected(null);
    setPrefillFromQueue(null);
    setDrawerMode(ModalDrawerModeEnum.ADD);
  };
  const openEdit = (t: ITriage) => {
    setSelected(t);
    setPrefillFromQueue(null);
    setDrawerMode(ModalDrawerModeEnum.EDIT);
  };
  const closeDrawer = () => {
    setDrawerMode(null);
    setSelected(null);
    setPrefillFromQueue(null);
  };

  const startFromQueue = async (entry: IQueueEntryRecord) => {
    if (entry.status === QueueEntryStatusEnum.WAITING) {
      const called = await toastPromise(call(entry.id), {
        loading: 'Calling patient…',
        success: 'Patient called',
        error: "Couldn't call — retry",
      });
      if (!called.ok) return;
    }
    if (entry.status !== QueueEntryStatusEnum.IN_SERVICE) {
      try {
        await start(entry.id);
      } catch (err) {
        toast.error(extractErrorMessage(err, "Couldn't start triage — retry"));
        return;
      }
    }
    setSelected(null);
    setPrefillFromQueue(entry);
    setDrawerMode(ModalDrawerModeEnum.ADD);
  };

  const removeEntry = async (entry: IQueueEntryRecord) => {
    const confirmed = await confirm({
      title: `Remove ${patientName(entry) ?? 'this patient'} from the triage queue?`,
      confirmLabel: 'Remove from queue',
      danger: true,
    });
    if (!confirmed) return;
    await toastPromise(remove(entry.id), {
      loading: 'Removing…',
      success: 'Removed from queue',
      error: "Couldn't remove — retry",
    });
  };

  const save = async (payload: ICreateTriageDto | IUpdateTriageDto, id?: string) => {
    const outcome = id
      ? await toastPromise(updateTriage(id, payload), {
          loading: 'Saving triage…',
          success: 'Triage updated',
          error: "Couldn't save — retry",
        })
      : await toastPromise(createTriage(payload as ICreateTriageDto), {
          loading: 'Recording triage…',
          success: 'Triage recorded — queue advanced',
          error: "Couldn't record — retry",
        });
    return outcome.ok;
  };

  return (
    <div className="flex flex-col gap-5">
      <Stats items={stats} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <Tabs<TabId>
          tabs={[
            { id: 'waiting', label: `Waiting queue (${entries.length})` },
            { id: 'all', label: `Triage records (${pagination.total})` },
          ]}
          active={tab}
          onChange={setTab}
        />
        <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={openAdd}>
          <FaPlus className="text-xs" />
          New triage
        </Button>
      </div>

      {tab === 'waiting' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {canCheckIn && (
            <div className="lg:col-span-1">
              <WalkInCheckIn onCheckedIn={refreshQueue} />
            </div>
          )}
          <div className={canCheckIn ? 'lg:col-span-2' : 'lg:col-span-3'}>
            <DataTable
              caption="Waiting for triage"
              className="rounded-lg border border-line bg-surface-raised"
              rows={entries}
              rowKey={(entry) => entry.id}
              empty={
                <EmptyState message="Nobody waiting for triage. Check in a walk-in to start." icon={FaStethoscope} />
              }
              columns={[
                {
                  key: 'sequence',
                  header: '#',
                  className: 'text-xs tabular-nums text-ink-muted',
                  cell: (entry) => entry.sequenceNumber,
                },
                {
                  key: 'patient',
                  header: 'Patient',
                  cell: (entry) => (
                    <>
                      <div className="text-sm font-medium text-ink">{patientName(entry) ?? entry.visitId}</div>
                      <div className="text-xs text-ink-muted">{entry.visit?.patient?.mrn}</div>
                      <PriorityBadge visit={entry.visit} />
                    </>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  cell: (entry) => (
                    <Pill variant={queueStatusVariant[entry.status] ?? PillVariantEnum.DEFAULT}>
                      {entry.status.replaceAll('_', ' ')}
                    </Pill>
                  ),
                },
                {
                  key: 'waiting',
                  header: 'Waiting',
                  className: 'text-xs tabular-nums text-ink-muted',
                  cell: (entry) => formatDistanceToNow(new Date(entry.createdAt), { addSuffix: true }),
                },
                (canStartTriage || canRemove) && {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  cell: (entry) => (
                    <div className="flex justify-end gap-3">
                      {canStartTriage && <RowAction onClick={() => startFromQueue(entry)}>Start triage</RowAction>}
                      {canRemove && (
                        <RowAction
                          danger
                          onClick={() => removeEntry(entry)}
                          aria-label="Remove from queue"
                          title="Remove from queue"
                        >
                          <FaTrash />
                        </RowAction>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      ) : triages.length === 0 ? (
        <EmptyState
          message="No triage records yet"
          icon={FaStethoscope}
          actionLabel="Record triage"
          onAction={openAdd}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
          <DataTable
            caption="Triage records"
            rows={triages}
            rowKey={(t) => t.id}
            columns={[
              {
                key: 'patient',
                header: 'Patient',
                cell: (t) => (
                  <>
                    <div className="text-sm font-medium text-ink">
                      {t.patient ? `${t.patient.firstName} ${t.patient.lastName}` : '—'}
                    </div>
                    <div className="text-xs text-ink-muted">{t.patient?.mrn}</div>
                  </>
                ),
              },
              { key: 'complaint', header: 'Chief complaint', className: 'text-ink', cell: (t) => t.chiefComplaint },
              {
                key: 'acuity',
                header: 'Acuity',
                cell: (t) => (
                  <Pill variant={acuityVariant[t.acuity] ?? PillVariantEnum.DEFAULT}>{t.acuity.replace('_', ' ')}</Pill>
                ),
              },
              {
                key: 'vitals',
                header: 'Vitals',
                className: 'font-mono text-xs text-ink-muted',
                cell: (t) => (
                  <>
                    {t.temperatureC ? `${t.temperatureC}°C · ` : ''}
                    {t.heartRate ? `HR ${t.heartRate} · ` : ''}
                    {t.bloodPressureSystolic && t.bloodPressureDiastolic
                      ? `${t.bloodPressureSystolic}/${t.bloodPressureDiastolic} · `
                      : ''}
                    {t.oxygenSaturation ? `SpO₂ ${t.oxygenSaturation}%` : ''}
                  </>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                cell: (t) => (
                  <Pill variant={statusVariant[t.status] ?? PillVariantEnum.DEFAULT}>
                    {t.status.replaceAll('_', ' ')}
                  </Pill>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                cell: (t) => <RowAction onClick={() => openEdit(t)}>Edit</RowAction>,
              },
            ]}
          />
          <Pagination {...pagination} onPageChange={setPage} label="Triage record pages" />
        </div>
      )}

      <TriageDrawer
        mode={drawerMode}
        triage={selected}
        prefillPatient={prefillFromQueue?.visit?.patient ?? null}
        prefillPatientId={prefillFromQueue?.visit?.patientId ?? prefillFromQueue?.visit?.patient?.id}
        prefillVisitId={prefillFromQueue?.visitId}
        onClose={closeDrawer}
        onSave={save}
      />
    </div>
  );
}
