'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { FaBoxes, FaClipboardList, FaPills, FaSearch } from 'react-icons/fa';
import { toast } from 'sonner';
import {
  Button,
  DataTable,
  DocumentButton,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Pill,
  RowAction,
  Stats,
  Tabs,
} from '@/components';
import { extractErrorMessage } from '@/helpers/errors';
import { formatAmount, formatDay } from '@/helpers/format';
import { formatStockQuantity } from '@/helpers/inventory.format';
import { toastPromise } from '@/helpers/toast';
import {
  DocumentEndpointEnum,
  ButtonVariantEnum,
  DepartmentEnum,
  InventoryItemTypeEnum,
  PillVariantEnum,
  PrescriptionStatusEnum,
  QueueEntryStatusEnum,
  StatVariantEnum,
} from '@/enum';
import {
  useActiveInventoryStores,
  useDepartmentQueue,
  useInventoryItems,
  useInventoryStock,
  useListTotal,
  usePagedSearch,
  usePrescriptions,
} from '@/hooks';
import pharmacyService from '@/helpers/pharmacy.service';
import { inventoryItemsService } from '@/helpers/inventory.service';
import { MAX_PAGE_SIZE } from '@/helpers/pagination';
import { canActOnStage, roleInGroup } from '@/helpers/role-groups';
import type { IPrescription, IQueueEntryRecord } from '@/interfaces';
import PriorityBadge from '@/components/queue/priority-badge';
import { useAuth, useConfirm } from '@/providers';

type TabId = 'waiting' | 'pending' | 'all' | 'medications';

// "Pending" work = not started or partly dispensed.
const OPEN_STATUSES = [PrescriptionStatusEnum.PENDING, PrescriptionStatusEnum.PARTIALLY_DISPENSED];

const statusVariant: Record<PrescriptionStatusEnum, PillVariantEnum> = {
  [PrescriptionStatusEnum.PENDING]: PillVariantEnum.WARNING,
  [PrescriptionStatusEnum.PARTIALLY_DISPENSED]: PillVariantEnum.INFO,
  [PrescriptionStatusEnum.DISPENSED]: PillVariantEnum.SUCCESS,
  [PrescriptionStatusEnum.CANCELLED]: PillVariantEnum.DANGER,
};

export default function PharmacyPage() {
  const confirm = useConfirm();
  const { effectiveRole } = useAuth();
  // Mirrors the API: pharmacists and administrators dispense; doctors and administrators cancel.
  const canDispense = roleInGroup(effectiveRole, 'DISPENSERS');
  const canCancel = roleInGroup(effectiveRole, 'PROVIDERS');
  const canWorkQueue = canActOnStage(effectiveRole, DepartmentEnum.MAIN_PHARMACY);
  const [tab, setTab] = useState<TabId>('waiting');
  const rxList = usePagedSearch('rxPage');
  const { prescriptions, pagination, dispensePrescription, cancelPrescription } = usePrescriptions({
    page: rxList.page,
    search: rxList.debouncedSearch,
    status: tab === 'pending' ? OPEN_STATUSES : undefined,
  });
  const { stores } = useActiveInventoryStores();
  const pharmacyStore = stores.find((s) => s.department === DepartmentEnum.MAIN_PHARMACY);
  const defaultStoreId = pharmacyStore?.id ?? stores[0]?.id ?? '';
  const hasStore = Boolean(defaultStoreId);
  const medicationCount = useListTotal(
    inventoryItemsService.buildListUrl({ isActive: true, type: InventoryItemTypeEnum.MEDICATION, limit: 1 }),
  );
  const pendingCount = useListTotal(pharmacyService.buildListUrl({ status: PrescriptionStatusEnum.PENDING, limit: 1 }));
  const partialCount = useListTotal(
    pharmacyService.buildListUrl({ status: PrescriptionStatusEnum.PARTIALLY_DISPENSED, limit: 1 }),
  );
  const dispensedCount = useListTotal(
    pharmacyService.buildListUrl({ status: PrescriptionStatusEnum.DISPENSED, limit: 1 }),
  );
  const {
    entries: waiting,
    call: callEntry,
    start: startEntry,
    complete: completeEntry,
    skip: skipEntry,
  } = useDepartmentQueue(DepartmentEnum.MAIN_PHARMACY);

  const changeTab = (next: TabId) => {
    setTab(next);
    rxList.setPage(1);
  };

  const stats = [
    {
      label: 'Waiting',
      value: waiting.filter((e) => e.status !== QueueEntryStatusEnum.COMPLETED).length,
      icon: FaClipboardList,
      variant: StatVariantEnum.Amber,
    },
    { label: 'Pending', value: pendingCount, icon: FaPills, variant: StatVariantEnum.Amber },
    { label: 'Partial', value: partialCount, icon: FaPills, variant: StatVariantEnum.Blue },
    { label: 'Dispensed', value: dispensedCount, icon: FaPills, variant: StatVariantEnum.Green },
  ];

  const dispenseAll = async (list: IPrescription[]) => {
    if (!defaultStoreId) {
      toast.error('Set up an inventory store before dispensing (Inventory → Stores)');
      return;
    }
    const jobs = list
      .map((p) => ({
        id: p.id,
        items: p.items
          .filter((i) => i.quantity - i.dispensedQuantity > 0)
          .map((i) => ({ prescriptionItemId: i.id, quantity: i.quantity - i.dispensedQuantity })),
      }))
      .filter((j) => j.items.length > 0);
    if (jobs.length === 0) return;
    await toastPromise(
      (async () => {
        for (const job of jobs) await dispensePrescription(job.id, { storeId: defaultStoreId, items: job.items });
      })(),
      {
        loading: 'Dispensing…',
        success: 'Dispensed',
        error: "Couldn't dispense — retry",
      },
    );
  };

  const cancel = async (p: IPrescription) => {
    const ok = await confirm({
      title: p.patient
        ? `Cancel ${p.patient.firstName} ${p.patient.lastName}'s prescription?`
        : 'Cancel this prescription?',
      message: p.items.map((i) => i.item?.name ?? i.itemId).join(', '),
      confirmLabel: 'Cancel prescription',
      cancelLabel: 'Keep prescription',
      danger: true,
    });
    if (!ok) return;
    await toastPromise(cancelPrescription(p.id, ''), {
      loading: 'Cancelling…',
      success: 'Prescription cancelled',
      error: "Couldn't cancel — retry",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        description={
          canDispense
            ? 'Prescription queue — dispense from active stores.'
            : 'Prescription queue — see who is waiting and what has been dispensed.'
        }
      />

      {canDispense && !hasStore && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-status-watch/40 bg-status-watch/10 p-3 text-sm text-status-watch">
          <div>
            <p className="font-semibold">No active inventory store</p>
            <p className="text-xs">
              Dispensing needs a Pharmacy-department store. Add one under Inventory › Stores and mark it active.
            </p>
          </div>
          <Link
            href="/inventory"
            className="inline-flex items-center gap-1.5 rounded-md bg-status-watch px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            Open Inventory →
          </Link>
        </div>
      )}

      <Stats items={stats} />

      <Tabs<TabId>
        tabs={[
          { id: 'waiting', label: `Waiting (${waiting.length})` },
          { id: 'pending', label: 'Pending' },
          { id: 'all', label: 'All prescriptions' },
          {
            id: 'medications',
            label: `Medications${medicationCount > 0 ? ` (${medicationCount})` : ''}`,
            icon: FaBoxes,
          },
        ]}
        active={tab}
        onChange={changeTab}
      />

      {tab === 'waiting' ? (
        <WaitingPharmacyQueue
          entries={waiting}
          canWorkQueue={canWorkQueue}
          canDispense={canDispense}
          onCall={async (e) => {
            try {
              await callEntry(e.id);
              toast.success('Patient called');
            } catch (err) {
              toast.error(extractErrorMessage(err, "Couldn't call — retry"));
            }
          }}
          onStart={async (e) => {
            try {
              if (e.status === QueueEntryStatusEnum.WAITING) await callEntry(e.id);
              await startEntry(e.id);
              toast.success('Service started');
            } catch (err) {
              toast.error(extractErrorMessage(err, "Couldn't start — retry"));
            }
          }}
          onDispenseAll={dispenseAll}
          onComplete={async (e) => {
            await toastPromise(completeEntry(e.id), {
              loading: 'Completing…',
              success: 'Completed',
              error: "Couldn't complete — retry",
            });
          }}
          onSkip={async (e) => {
            const patient = e.visit?.patient;
            const ok = await confirm({
              title: patient ? `Skip ${patient.firstName} ${patient.lastName}?` : 'Skip this patient?',
              confirmLabel: 'Skip patient',
            });
            if (!ok) return;
            await toastPromise(skipEntry(e.id), {
              loading: 'Skipping…',
              success: 'Skipped',
              error: "Couldn't skip — retry",
            });
          }}
        />
      ) : tab === 'medications' ? (
        <MedicationsCatalog storeId={defaultStoreId} />
      ) : (
        <>
          <Input
            className="max-w-sm"
            placeholder="Search patient / MRN"
            value={rxList.search}
            onChange={(e) => rxList.setSearch(e.target.value)}
          />

          {prescriptions.length === 0 ? (
            <EmptyState
              message={rxList.debouncedSearch ? 'No prescriptions match your search' : 'No prescriptions'}
              icon={FaPills}
            />
          ) : (
            <PrescriptionsTable
              rows={prescriptions}
              pagination={<Pagination {...pagination} onPageChange={rxList.setPage} label="Prescription pages" />}
              onDispense={canDispense ? (p) => dispenseAll([p]) : undefined}
              onCancel={canCancel ? cancel : undefined}
            />
          )}
        </>
      )}
    </div>
  );
}

function MedicationsCatalog({ storeId }: { storeId: string }) {
  const { page, setPage, search, setSearch, debouncedSearch } = usePagedSearch('medsPage');
  const { items, pagination, isLoading } = useInventoryItems({
    page,
    search: debouncedSearch,
    isActive: true,
    type: InventoryItemTypeEnum.MEDICATION,
  });
  // On-hand quantities for just the medications on this page.
  const itemIds = items.map((i) => i.id);
  const { stock } = useInventoryStock(
    { storeId, itemIds, limit: MAX_PAGE_SIZE },
    { enabled: Boolean(storeId) && itemIds.length > 0 },
  );
  const onHandByItem = new Map(stock.map((st) => [st.itemId, st.quantity]));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="relative w-full max-w-sm">
          <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted" />
          <Input
            className="pl-9"
            placeholder="Search medication / SKU / manufacturer"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Link href="/inventory" className="text-xs font-medium text-primary hover:text-primary-hover">
          Manage in inventory →
        </Link>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-raised p-6">
          <div className="h-4 w-40 animate-pulse rounded bg-line" />
          <div className="h-3 w-full animate-pulse rounded bg-line/70" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-line/70" />
        </div>
      ) : items.length === 0 && !debouncedSearch ? (
        <EmptyState
          message="No medications configured"
          icon={FaBoxes}
          actionLabel="Add in Inventory"
          onAction={() => (window.location.href = '/inventory')}
        />
      ) : items.length === 0 ? (
        <EmptyState message="No medications match your search" icon={FaBoxes} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
          <DataTable
            rows={items}
            rowKey={(i) => i.id}
            columns={[
              {
                key: 'medication',
                header: 'Medication',
                cell: (i) => (
                  <>
                    <div className="text-sm font-medium text-ink">{i.name}</div>
                    {i.description && <div className="text-xs text-ink-muted line-clamp-1">{i.description}</div>}
                  </>
                ),
              },
              { key: 'sku', header: 'SKU', className: 'font-mono text-xs text-ink-muted', cell: (i) => i.sku },
              {
                key: 'manufacturer',
                header: 'Manufacturer',
                className: 'text-ink-muted',
                cell: (i) => i.manufacturer ?? '—',
              },
              { key: 'unit', header: 'Unit', className: 'text-ink-muted', cell: (i) => i.unitOfMeasure },
              {
                key: 'price',
                header: 'Unit price',
                className: 'tabular-nums text-ink',
                cell: (i) => formatAmount(i.unitPrice),
              },
              {
                key: 'stock',
                header: 'In stock',
                className: 'tabular-nums text-ink',
                cell: (i) => formatStockQuantity(onHandByItem.get(i.id) ?? 0, i),
              },
              {
                key: 'reorder',
                header: 'Reorder at',
                className: 'tabular-nums text-ink-muted',
                cell: (i) => i.minStockLevel,
              },
              {
                key: 'status',
                header: 'Status',
                cell: (i) => (
                  <Pill variant={i.isActive ? PillVariantEnum.SUCCESS : PillVariantEnum.DEFAULT}>
                    {i.isActive ? 'active' : 'inactive'}
                  </Pill>
                ),
              },
            ]}
          />
          <Pagination {...pagination} onPageChange={setPage} label="Medication pages" />
        </div>
      )}
    </div>
  );
}

interface WaitingActionsProps {
  /** Call, start, complete and skip: the pharmacy queue's own staff only. */
  canWorkQueue: boolean;
  canDispense: boolean;
  onCall: (e: IQueueEntryRecord) => void;
  onStart: (e: IQueueEntryRecord) => void;
  onDispenseAll: (list: IPrescription[]) => void;
  onComplete: (e: IQueueEntryRecord) => void;
  onSkip: (e: IQueueEntryRecord) => void;
}

function WaitingPharmacyQueue({ entries, ...actions }: WaitingActionsProps & { entries: IQueueEntryRecord[] }) {
  return (
    <DataTable
      className="rounded-lg border border-line bg-surface-raised"
      rows={entries}
      rowKey={(e) => e.id}
      empty={<EmptyState message="Nobody waiting for pharmacy" icon={FaClipboardList} />}
      columns={[
        {
          key: 'patient',
          header: 'Patient',
          cell: (e) => {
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
          key: 'prescriptions',
          header: 'Prescriptions',
          className: 'text-ink',
          cell: (e) => <OpenPrescriptionItems entry={e} />,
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
        (actions.canWorkQueue || actions.canDispense) && {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (e) => <WaitingActions entry={e} {...actions} />,
        },
      ]}
    />
  );
}

// Each waiting patient's open prescriptions (a handful), instead of loading every prescription to match them up.
// Both cells that need them use this hook; SWR shares the one request.
function useOpenPrescriptions(entry: IQueueEntryRecord) {
  const patientId = entry.visit?.patientId ?? entry.visit?.patient?.id;
  // Without a patient id the filter would match everyone, so skip the request.
  return usePrescriptions({ patientId, status: OPEN_STATUSES, limit: 20 }, { enabled: Boolean(patientId) })
    .prescriptions;
}

function OpenPrescriptionItems({ entry }: { entry: IQueueEntryRecord }) {
  const rx = useOpenPrescriptions(entry);
  return rx.length === 0 ? '—' : rx.flatMap((p) => p.items.map((i) => i.item?.name ?? i.itemId)).join(', ');
}

function WaitingActions({
  entry: e,
  canWorkQueue,
  canDispense,
  onCall,
  onStart,
  onDispenseAll,
  onComplete,
  onSkip,
}: WaitingActionsProps & { entry: IQueueEntryRecord }) {
  const rx = useOpenPrescriptions(e);
  return (
    <div className="flex justify-end gap-3">
      {canWorkQueue && e.status === QueueEntryStatusEnum.WAITING && (
        <RowAction onClick={() => onCall(e)}>Call</RowAction>
      )}
      {canWorkQueue && e.status !== QueueEntryStatusEnum.IN_SERVICE && (
        <RowAction onClick={() => onStart(e)}>Start</RowAction>
      )}
      {canDispense && rx.length > 0 && <RowAction onClick={() => onDispenseAll(rx)}>Dispense</RowAction>}
      {canWorkQueue && (
        <>
          <button
            type="button"
            onClick={() => onComplete(e)}
            className="text-xs font-medium text-normal hover:opacity-80"
          >
            Complete
          </button>
          <button type="button" onClick={() => onSkip(e)} className="text-xs font-medium text-ink-muted hover:text-ink">
            Skip
          </button>
        </>
      )}
    </div>
  );
}

function PrescriptionsTable({
  rows,
  pagination,
  onDispense,
  onCancel,
}: {
  rows: IPrescription[];
  pagination: ReactNode;
  /** Omitted for roles the API does not allow to dispense. */
  onDispense?: (p: IPrescription) => void;
  /** Omitted for roles the API does not allow to cancel. */
  onCancel?: (p: IPrescription) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
      <DataTable
        rows={rows}
        rowKey={(p) => p.id}
        columns={[
          {
            key: 'patient',
            header: 'Patient',
            cell: (p) => (
              <>
                <div className="text-sm font-medium text-ink">
                  {p.patient ? `${p.patient.firstName} ${p.patient.lastName}` : '—'}
                </div>
                <div className="text-xs text-ink-muted">{p.patient?.mrn}</div>
              </>
            ),
          },
          {
            key: 'items',
            header: 'Items',
            className: 'text-ink',
            cell: (p) => p.items.map((i) => i.item?.name ?? i.itemId).join(', '),
          },
          {
            key: 'progress',
            header: 'Progress',
            className: 'tabular-nums text-ink-muted',
            cell: (p) => {
              const totalQty = p.items.reduce((s, i) => s + i.quantity, 0);
              const dispensedQty = p.items.reduce((s, i) => s + i.dispensedQuantity, 0);
              return `${dispensedQty}/${totalQty}`;
            },
          },
          {
            key: 'status',
            header: 'Status',
            cell: (p) => (
              <Pill variant={statusVariant[p.status] ?? PillVariantEnum.DEFAULT}>{p.status.replaceAll('_', ' ')}</Pill>
            ),
          },
          {
            key: 'created',
            header: 'Created',
            className: 'text-xs text-ink-muted tabular-nums',
            cell: (p) => formatDay(p.createdAt),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            cell: (p) => {
              const complete =
                p.status === PrescriptionStatusEnum.DISPENSED || p.status === PrescriptionStatusEnum.CANCELLED;
              return (
                <div className="flex justify-end gap-3">
                  <DocumentButton endpoint={DocumentEndpointEnum.PRESCRIPTION} id={p.id}>
                    Print
                  </DocumentButton>
                  {!complete && onDispense && (
                    <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={() => onDispense(p)}>
                      Dispense
                    </Button>
                  )}
                  {!complete && onCancel && (
                    <RowAction danger onClick={() => onCancel(p)}>
                      Cancel
                    </RowAction>
                  )}
                </div>
              );
            },
          },
        ]}
      />
      {pagination}
    </div>
  );
}
