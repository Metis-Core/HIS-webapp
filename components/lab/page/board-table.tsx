import { format } from 'date-fns';
import { FaFlask } from 'react-icons/fa';
import { EmptyState, Pill } from '@/components';
import DataTable, { RowAction } from '@/components/tables/data-table';
import type { ILabOrderItem, IUser } from '@/interfaces';
import LabFlagPill from '../lab-flag.pill';
import { itemStatusVariant, statusLabel } from '../lab-status';

const when = (at?: Date | null, by?: IUser | null) =>
  at ? (
    <>
      <div className="tabular-nums">{format(new Date(at), 'dd MMM HH:mm')}</div>
      {by && <div className="text-ink-muted">{`${by.firstName ?? ''} ${by.lastName ?? ''}`.trim()}</div>}
    </>
  ) : (
    <span className="text-ink-muted">—</span>
  );

const worstFlag = (item: ILabOrderItem) => Object.values(item.resultFlags ?? {})[0];

interface BoardTableProps {
  items: ILabOrderItem[];
  onOpen: (orderId: string) => void;
}

/** C1: every test on the bench with who collected, resulted and verified it, and when. */
export default function BoardTable({ items, onOpen }: BoardTableProps) {
  return (
    <DataTable
      caption="Tests on the bench"
      rows={items}
      rowKey={(item) => item.id}
      empty={<EmptyState message="No tests match these filters" icon={FaFlask} />}
      columns={[
        {
          key: 'patient',
          header: 'Patient',
          className: 'text-xs',
          cell: (item) => {
            const patient = item.order?.patient;
            return (
              <>
                <div className="text-sm font-medium text-ink">
                  {patient ? `${patient.firstName} ${patient.lastName}` : '—'}
                </div>
                <div className="text-ink-muted">
                  {patient?.mrn} · {item.order?.priority}
                </div>
              </>
            );
          },
        },
        {
          key: 'test',
          header: 'Test',
          className: 'text-xs',
          cell: (item) => (
            <>
              <span className="font-mono">{item.test?.code}</span> {item.test?.name}
            </>
          ),
        },
        {
          key: 'status',
          header: 'Status',
          className: 'text-xs',
          cell: (item) => (
            <div className="flex items-center gap-1">
              <Pill variant={itemStatusVariant[item.status]}>{statusLabel(item.status)}</Pill>
              <LabFlagPill flag={worstFlag(item)} />
            </div>
          ),
        },
        {
          key: 'collected',
          header: 'Collected',
          className: 'text-xs',
          cell: (item) => when(item.collectedAt, item.collectedBy),
        },
        {
          key: 'resulted',
          header: 'Resulted',
          className: 'text-xs',
          cell: (item) => when(item.resultedAt, item.resultedBy),
        },
        {
          key: 'verified',
          header: 'Verified',
          className: 'text-xs',
          cell: (item) => when(item.verifiedAt, item.verifiedBy),
        },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (item) => <RowAction onClick={() => onOpen(item.orderId)}>Open</RowAction>,
        },
      ]}
    />
  );
}
