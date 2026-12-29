'use client';

import { useMemo, useRef, useState } from 'react';
import { FaExclamationCircle, FaExclamationTriangle } from 'react-icons/fa';
import { Button, DataTable, Drawer, Dropdown, Input } from '@/components';
import { ButtonVariantEnum, PrescriptionItemStatusEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { formatDay } from '@/helpers/format';
import { MAX_PAGE_SIZE } from '@/helpers/pagination';
import { toastPromise } from '@/helpers/toast';
import { useActiveInventoryStores, useInventoryStock } from '@/hooks';
import type { IOption, IPrescription, IPrescriptionItem } from '@/interfaces';
import {
  clampQuantity,
  defaultDispenseStore,
  defaultQuantities,
  dispenseActionLabel,
  dispenseOutcome,
  dispenseRequests,
  dueAfter,
  dueItems,
  requestedByMedicine,
  stillDue,
  stockWarning,
} from './pharmacy-format';
import PrescriptionItems from './prescription-items';
import { useLivePrescriptions } from './use-open-prescriptions';

interface DispenseDrawerProps {
  /** One prescription, or a waiting patient's open ones; null keeps the drawer shut. */
  prescriptions: IPrescription[] | null;
  onClose: () => void;
  /** Runs once anything has been handed over, e.g. to refresh the pharmacy queue. */
  onDispensed?: () => void;
}

/** Hands over some or all of what is still due, from a chosen store. */
export default function DispenseDrawer({ prescriptions, onClose, onDispensed }: DispenseDrawerProps) {
  const open = Boolean(prescriptions?.length);
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={prescriptions ? dispenseActionLabel(prescriptions) : 'Dispense'}
      width="w-[760px]"
    >
      {prescriptions && open && (
        <DispenseForm
          key={prescriptions.map((p) => p.id).join()}
          snapshot={prescriptions}
          onClose={onClose}
          onDispensed={onDispensed}
        />
      )}
    </Drawer>
  );
}

interface DispenseFailure {
  message: string;
  /** Medicines handed over before the request that failed. */
  dispensed: string[];
}

const nameOf = (item: IPrescriptionItem) => item.item?.name ?? item.itemId;

function DispenseForm({
  snapshot,
  onClose,
  onDispensed,
}: Omit<DispenseDrawerProps, 'prescriptions'> & { snapshot: IPrescription[] }) {
  const { prescriptions, dispensePrescription } = useLivePrescriptions(snapshot);
  const { stores, isLoading: storesLoading } = useActiveInventoryStores();
  const [chosenStoreId, setStoreId] = useState('');
  // Only the boxes the user changed; the others hold what is still due.
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [failure, setFailure] = useState<DispenseFailure | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const storeId = chosenStoreId || defaultDispenseStore(stores);
  const storeOptions: IOption[] = useMemo(() => stores.map((s) => ({ label: s.name, value: s.id })), [stores]);
  const noStores = !storesLoading && stores.length === 0;

  const due = dueItems(prescriptions);
  const givenInFull = prescriptions
    .flatMap((p) => p.items)
    .filter((i) => i.status === PrescriptionItemStatusEnum.DISPENSED);
  const prescribedOn = new Map(prescriptions.map((p) => [p.id, formatDay(p.createdAt)]));
  const quantities = { ...defaultQuantities(prescriptions), ...typed };
  const requests = dispenseRequests(prescriptions, quantities, storeId, notes);
  const requested = requestedByMedicine(prescriptions, quantities);

  const itemIds = [...new Set(due.map((i) => i.itemId))];
  const stock = useInventoryStock(
    { storeId, itemIds, limit: MAX_PAGE_SIZE },
    { enabled: Boolean(storeId) && itemIds.length > 0 },
  );
  const stockKnown = Boolean(storeId) && !stock.isLoading && !stock.error;
  // Rows from the previous store linger while a newly chosen one loads; never count those.
  const onHand = new Map(stock.stock.filter((s) => s.storeId === storeId).map((s) => [s.itemId, s.quantity]));

  const hint =
    due.length === 0
      ? null
      : requests.length === 0
        ? 'Enter a quantity above 0 for at least one medicine.'
        : !storeId && stores.length > 0
          ? 'Choose the store to dispense from.'
          : null;

  const setQuantity = (id: string, value: string) => setTyped((current) => ({ ...current, [id]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting.current || !storeId || requests.length === 0) return;
    submitting.current = true;
    setBusy(true);
    setFailure(null);
    const names = new Map(due.map((i) => [i.id, nameOf(i)]));
    const handed: string[] = [];
    let error: unknown;
    const work = (async () => {
      try {
        for (const { id, dto } of requests) {
          await dispensePrescription(id, dto);
          handed.push(...dto.items.map((line) => line.prescriptionItemId));
        }
      } catch (err) {
        error = err;
        throw err;
      }
    })();
    const outcome = await toastPromise(work, {
      loading: 'Dispensing…',
      success: dispenseOutcome(dueAfter(prescriptions, quantities)),
      error: "Couldn't dispense — retry",
    });
    submitting.current = false;
    setBusy(false);
    if (handed.length > 0) onDispensed?.();
    if (outcome.ok) return onClose();
    // What already went out drops to 0, so trying again never hands it over twice.
    setTyped((current) => ({ ...current, ...Object.fromEntries(handed.map((id) => [id, '0'])) }));
    setFailure({
      message: extractErrorMessage(error, "Couldn't dispense — retry"),
      dispensed: [...new Set(handed.map((id) => names.get(id) ?? id))],
    });
  };

  const patient = snapshot[0]?.patient;

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-ink">
            {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient'}
          </p>
          {patient?.mrn && <p className="text-xs text-ink-muted">{patient.mrn}</p>}
        </div>
        <div className="w-full max-w-xs">
          <Dropdown
            label="Store"
            placeholder="Choose a store"
            options={storeOptions}
            value={storeOptions.find((o) => o.value === storeId) ?? null}
            onChange={(o) => setStoreId(o && !Array.isArray(o) ? String(o.value) : '')}
            isLoading={storesLoading}
          />
        </div>
      </div>

      {noStores && (
        <p className="flex items-center gap-1.5 text-xs text-watch">
          <FaExclamationTriangle aria-hidden className="h-3 w-3 shrink-0" />
          No active store yet. Add one under Inventory › Stores.
        </p>
      )}

      {due.length === 0 ? (
        <p className="rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink-muted">
          Nothing is still due.
        </p>
      ) : (
        <DataTable
          dense
          className="rounded-lg border border-line"
          caption="Medicines still due"
          rows={due}
          rowKey={(i) => i.id}
          columns={[
            {
              key: 'medicine',
              header: 'Medicine',
              cell: (i) => (
                <>
                  <div className="font-medium text-ink">{nameOf(i)}</div>
                  <div className="text-xs text-ink-muted">
                    {[i.dosage, i.frequency, i.duration].filter(Boolean).join(' · ')}
                    {i.instructions ? ` — ${i.instructions}` : ''}
                  </div>
                  {prescriptions.length > 1 && (
                    <div className="text-xs text-ink-muted">Prescription of {prescribedOn.get(i.prescriptionId)}</div>
                  )}
                </>
              ),
            },
            {
              key: 'prescribed',
              header: 'Prescribed',
              align: 'right',
              className: 'tabular-nums text-ink-muted',
              cell: (i) => i.quantity,
            },
            {
              key: 'given',
              header: 'Already given',
              align: 'right',
              className: 'tabular-nums text-ink-muted',
              cell: (i) => i.dispensedQuantity,
            },
            {
              key: 'due',
              header: 'Still due',
              align: 'right',
              className: 'tabular-nums font-medium text-ink',
              cell: (i) => stillDue(i),
            },
            {
              key: 'stock',
              header: 'In stock',
              align: 'right',
              className: 'tabular-nums text-ink-muted',
              cell: (i) => (stockKnown ? (onHand.get(i.itemId) ?? 0) : storeId && stock.isLoading ? '…' : '—'),
            },
            {
              key: 'quantity',
              header: 'Give now',
              align: 'right',
              cell: (i) => {
                const max = stillDue(i);
                const value = quantities[i.id] ?? '';
                const warning =
                  stockKnown && clampQuantity(value, max) > 0
                    ? stockWarning(requested.get(i.itemId) ?? 0, onHand.get(i.itemId) ?? 0)
                    : null;
                return (
                  <div className="flex flex-col items-end gap-1">
                    <div className="w-20">
                      <Input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={max}
                        step={1}
                        aria-label={`Give now: ${nameOf(i)}`}
                        aria-describedby={warning ? `${i.id}-stock` : undefined}
                        className="text-right tabular-nums"
                        value={value}
                        onChange={(e) => setQuantity(i.id, e.target.value)}
                        onBlur={(e) => setQuantity(i.id, String(clampQuantity(e.target.value, max)))}
                      />
                    </div>
                    {warning && (
                      <p id={`${i.id}-stock`} className="flex items-center gap-1 whitespace-nowrap text-xs text-watch">
                        <FaExclamationTriangle aria-hidden className="h-3 w-3 shrink-0" />
                        {warning}
                      </p>
                    )}
                  </div>
                );
              },
            },
          ]}
        />
      )}

      {givenInFull.length > 0 && (
        <section>
          <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-muted">Given in full</h3>
          <PrescriptionItems items={givenInFull} />
        </section>
      )}

      <Input
        label="Notes (optional)"
        value={notes}
        placeholder="e.g. Rest to collect on Friday"
        onChange={(e) => setNotes(e.target.value)}
      />

      {failure && (
        <div role="alert" className="flex gap-2 rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical">
          <FaExclamationCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p>{failure.message}</p>
            {failure.dispensed.length > 0 && (
              <p className="mt-0.5 text-xs">Dispensed before this: {failure.dispensed.join(', ')}.</p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        {hint && <p className="mr-auto text-xs text-ink-muted">{hint}</p>}
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={onClose}>
          Close
        </Button>
        <Button
          type="submit"
          variant={ButtonVariantEnum.PRIMARY}
          loading={busy}
          disabled={!storeId || requests.length === 0}
        >
          Dispense
        </Button>
      </div>
    </form>
  );
}
