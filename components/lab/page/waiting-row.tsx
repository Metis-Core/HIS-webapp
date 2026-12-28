'use client';

import { RowAction } from '@/components/tables/data-table';
import { LabOrderStatusEnum, QueueEntryStatusEnum as Q } from '@/enum';
import { useLabOrders } from '@/hooks';
import type { ILabOrder, IQueueEntryRecord } from '@/interfaces';

export interface WaitingActions {
  onCall: (e: IQueueEntryRecord) => void;
  onStart: (e: IQueueEntryRecord) => void;
  onOpen: (o: ILabOrder) => void;
  onOrder: (e: IQueueEntryRecord) => void;
  onComplete: (e: IQueueEntryRecord) => void;
  onSkip: (e: IQueueEntryRecord) => void;
}

// One visit's orders per row (a visit has a handful), instead of loading every order to match them up.
// Both cells below ask for the same key, so SWR makes one request per row.
const useVisitOrders = (visitId: string) => useLabOrders({ visitId, limit: 20 }).orders;

export function WaitingOrderCodes({ visitId }: { visitId: string }) {
  const orders = useVisitOrders(visitId);
  return orders.length === 0 ? '—' : orders.flatMap((o) => o.items.map((i) => i.test?.code ?? '—')).join(', ');
}

export function WaitingRowActions({ entry: e, actions }: { entry: IQueueEntryRecord; actions: WaitingActions }) {
  const active = useVisitOrders(e.visitId).find((o) => o.status !== LabOrderStatusEnum.CANCELLED);
  return (
    <div className="flex justify-end gap-3">
      {e.status === Q.WAITING && <RowAction onClick={() => actions.onCall(e)}>Call</RowAction>}
      {e.status !== Q.IN_SERVICE && <RowAction onClick={() => actions.onStart(e)}>Start</RowAction>}
      {active ? (
        <RowAction onClick={() => actions.onOpen(active)}>Enter results</RowAction>
      ) : (
        <RowAction onClick={() => actions.onOrder(e)}>Order tests</RowAction>
      )}
      <button type="button" onClick={() => actions.onComplete(e)} className="text-xs font-medium text-normal">
        Complete
      </button>
      <button type="button" onClick={() => actions.onSkip(e)} className="text-xs font-medium text-ink-muted">
        Skip
      </button>
    </div>
  );
}
