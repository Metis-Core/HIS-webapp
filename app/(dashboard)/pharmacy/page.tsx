'use client';

import { useCallback, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { FaBoxes, FaClipboardList, FaExclamationTriangle, FaPills, FaSearch } from 'react-icons/fa';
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
import CloseRemainingModal from '@/components/pharmacy/close-remaining.modal';
import DispenseDrawer from '@/components/pharmacy/dispense.drawer';
import {
  OPEN_PRESCRIPTION_STATUSES,
  dispenseActionLabel,
  hasStillDue,
  isOpenPrescription,
} from '@/components/pharmacy/pharmacy-format';
import PrescriptionItems from '@/components/pharmacy/prescription-items';
import PrescriptionStatusPill from '@/components/pharmacy/prescription-status-pill';
import { useOpenPrescriptions } from '@/components/pharmacy/use-open-prescriptions';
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

export default function PharmacyPage() {
  const confirm = useConfirm();
  const { effectiveRole } = useAuth();
  // Mirrors the API: pharmacists and administrators dispense and close what won't be given;
  // doctors and administrators cancel.
  const canDispense = roleInGroup(effectiveRole, 'DISPENSERS');
  const canCancel = roleInGroup(effectiveRole, 'PROVIDERS');
  const canWorkQueue = canActOnStage(effectiveRole, DepartmentEnum.MAIN_PHARMACY);
  const [tab, setTab] = useState<TabId>('waiting');
  const [dispensing, setDispensing] = useState<IPrescription[] | null>(null);
  const [closing, setClosing] = useState<IPrescription[] | null>(null);
  const closeDispenseDrawer = useCallback(() => setDispensing(null), []);
  const closeReasonModal = useCallback(() => setClosing(null), []);
  const rxList = usePagedSearch('rxPage');
  const { prescriptions, pagination, cancelPrescription } = usePrescriptions({
    page: rxList.page,
    search: rxList.debouncedSearch,
    status: tab === 'pending' ? OPEN_PRESCRIPTION_STATUSES : undefined,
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
    mutate: refreshWaiting,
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
    { label: 'Partly dispensed', value: partialCount, icon: FaPills, variant: StatVariantEnum.Blue },
    { label: 'Dispensed', value: dispensedCount, icon: FaPills, variant: StatVariantEnum.Green },
  ];

  const cancel = async (p: IPrescription) => {
    const ok = await confirm({
      title: p.patient
        ? `Cancel ${p.patient.firstName} ${p.patient.lastName}'s prescription?`
        : 'Cancel this prescription?',
      message: (
        <>
          <p>{p.items.map((i) => i.item?.name ?? i.itemId).join(', ')}</p>
          {p.items.some((i) => i.dispensedQuantity > 0) && (
            <p className="mt-2">Medicine already given stays on the bill.</p>
          )}
        </>
      ),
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
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-watch/40 bg-watch-soft p-3 text-sm text-watch"
        >
          <div className="flex items-start gap-2">
            <FaExclamationTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">No active inventory store</p>
              <p className="text-xs">
                Dispensing needs a Pharmacy-department store. Add one under Inventory › Stores and mark it active.
              </p>
            </div>
          </div>
          <Link
            href="/inventory"
            className="inline-flex items-center gap-1.5 rounded-md bg-watch px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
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
          onDispense={setDispensing}
          onCloseRemaining={setClosing}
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
              onDispense={canDispense ? (p) => setDispensing([p]) : undefined}
              onCloseRemaining={canDispense ? (p) => setClosing([p]) : undefined}
              onCancel={canCancel ? cancel : undefined}
            />
          )}
        </>
      )}

      <DispenseDrawer
        prescriptions={dispensing}
        onClose={closeDispenseDrawer}
        onDispensed={() => void refreshWaiting()}
      />
      <CloseRemainingModal prescriptions={closing} onClose={closeReasonModal} onClosed={() => void refreshWaiting()} />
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
  /** Opens the dispense drawer with the patient's open prescriptions. */
  onDispense: (list: IPrescription[]) => void;
  /** Asks why the rest of the patient's open prescriptions won't be given. */
  onCloseRemaining: (list: IPrescription[]) => void;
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
function useWaitingPrescriptions(entry: IQueueEntryRecord) {
  return useOpenPrescriptions(entry.visit?.patientId ?? entry.visit?.patient?.id).prescriptions;
}

function OpenPrescriptionItems({ entry }: { entry: IQueueEntryRecord }) {
  const rx = useWaitingPrescriptions(entry);
  return rx.length === 0 ? '—' : <PrescriptionItems items={rx.flatMap((p) => p.items)} />;
}

function WaitingActions({
  entry: e,
  canWorkQueue,
  canDispense,
  onCall,
  onStart,
  onDispense,
  onCloseRemaining,
  onComplete,
  onSkip,
}: WaitingActionsProps & { entry: IQueueEntryRecord }) {
  const rx = useWaitingPrescriptions(e).filter(hasStillDue);
  return (
    <div className="flex justify-end gap-3">
      {canWorkQueue && e.status === QueueEntryStatusEnum.WAITING && (
        <RowAction onClick={() => onCall(e)}>Call</RowAction>
      )}
      {canWorkQueue && e.status !== QueueEntryStatusEnum.IN_SERVICE && (
        <RowAction onClick={() => onStart(e)}>Start</RowAction>
      )}
      {canDispense && rx.length > 0 && (
        <>
          <RowAction onClick={() => onDispense(rx)}>{dispenseActionLabel(rx)}</RowAction>
          <RowAction onClick={() => onCloseRemaining(rx)}>Won&apos;t be given</RowAction>
        </>
      )}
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
  onCloseRemaining,
  onCancel,
}: {
  rows: IPrescription[];
  pagination: ReactNode;
  /** Omitted for roles the API does not allow to dispense. */
  onDispense?: (p: IPrescription) => void;
  /** Omitted for roles the API does not allow to close what won't be given. */
  onCloseRemaining?: (p: IPrescription) => void;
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
            key: 'medicines',
            header: 'Medicines',
            cell: (p) => <PrescriptionItems items={p.items} />,
          },
          {
            key: 'status',
            header: 'Status',
            cell: (p) => <PrescriptionStatusPill status={p.status} />,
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
              const open = isOpenPrescription(p.status);
              const due = open && hasStillDue(p);
              return (
                <div className="flex items-center justify-end gap-3">
                  <DocumentButton endpoint={DocumentEndpointEnum.PRESCRIPTION} id={p.id}>
                    Print
                  </DocumentButton>
                  {due && onDispense && (
                    <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={() => onDispense(p)}>
                      {dispenseActionLabel([p])}
                    </Button>
                  )}
                  {due && onCloseRemaining && (
                    <RowAction onClick={() => onCloseRemaining(p)}>Won&apos;t be given</RowAction>
                  )}
                  {open && onCancel && (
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
