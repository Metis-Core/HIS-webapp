import { format } from 'date-fns';
import { FaFlask } from 'react-icons/fa';
import { EmptyState, Pill } from '@/components';
import DataTable, { RowAction } from '@/components/tables/data-table';
import { PillVariantEnum } from '@/enum';
import type { ILabOrder } from '@/interfaces';
import { orderStatusVariant, statusLabel } from '../lab-status';

interface OrdersTableProps {
  orders: ILabOrder[];
  filtered: boolean;
  onOpen: (o: ILabOrder) => void;
}

export default function OrdersTable({ orders, filtered, onOpen }: OrdersTableProps) {
  return (
    <DataTable
      caption="Lab orders"
      rows={orders}
      rowKey={(o) => o.id}
      empty={
        <EmptyState message={filtered ? 'No lab orders match these filters' : 'No lab orders yet'} icon={FaFlask} />
      }
      columns={[
        {
          key: 'patient',
          header: 'Patient',
          cell: (o) => (
            <>
              <div className="text-sm font-medium text-ink">
                {o.patient ? `${o.patient.firstName} ${o.patient.lastName}` : '—'}
              </div>
              <div className="text-xs text-ink-muted">
                {o.patient?.mrn}
                {o.referringClinician ? ` · Ref: ${o.referringClinician}` : ''}
              </div>
            </>
          ),
        },
        {
          key: 'tests',
          header: 'Tests',
          className: 'text-ink',
          cell: (o) => o.items.map((i) => i.test?.code ?? '—').join(', '),
        },
        {
          key: 'priority',
          header: 'Priority',
          cell: (o) => <Pill variant={PillVariantEnum.DEFAULT}>{o.priority}</Pill>,
        },
        {
          key: 'status',
          header: 'Status',
          cell: (o) => <Pill variant={orderStatusVariant[o.status]}>{statusLabel(o.status)}</Pill>,
        },
        {
          key: 'ordered',
          header: 'Ordered',
          className: 'text-xs tabular-nums text-ink-muted',
          cell: (o) => format(new Date(o.createdAt), 'dd MMM yyyy HH:mm'),
        },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (o) => <RowAction onClick={() => onOpen(o)}>Open</RowAction>,
        },
      ]}
    />
  );
}
