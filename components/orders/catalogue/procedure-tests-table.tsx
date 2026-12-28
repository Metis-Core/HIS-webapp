import { FaXRay } from 'react-icons/fa';
import { EmptyState } from '@/components';
import { CatalogueRowActions, CatalogueStatusPill } from '@/components/lab/tests/catalogue-editor';
import DataTable from '@/components/tables/data-table';
import { formatUGX } from '@/helpers/format';
import type { IProcedureTest } from '@/interfaces';
import { CATEGORY_LABEL } from '../order-format';

interface ProcedureTestsTableProps {
  tests: IProcedureTest[];
  searching: boolean;
  onAdd: () => void;
  onEdit: (test: IProcedureTest) => void;
  onDelete: (test: IProcedureTest) => void;
  onToggleActive: (test: IProcedureTest) => void;
}

export default function ProcedureTestsTable({
  tests,
  searching,
  onAdd,
  onEdit,
  onDelete,
  onToggleActive,
}: ProcedureTestsTableProps) {
  return (
    <DataTable
      caption="Imaging and procedure catalogue"
      rows={tests}
      rowKey={(test) => test.id}
      empty={
        searching ? (
          <EmptyState message="Nothing matches your search" icon={FaXRay} />
        ) : (
          <EmptyState
            message="No imaging or procedures yet"
            icon={FaXRay}
            actionLabel="Add the first one"
            onAction={onAdd}
          />
        )
      }
      columns={[
        { key: 'code', header: 'Code', className: 'font-mono text-xs text-ink', cell: (test) => test.code },
        { key: 'name', header: 'Name', className: 'font-medium text-ink', cell: (test) => test.name },
        {
          key: 'category',
          header: 'Category',
          className: 'text-ink-muted',
          cell: (test) => CATEGORY_LABEL[test.category],
        },
        {
          key: 'template',
          header: 'Template',
          className: 'text-xs text-ink-muted',
          cell: (test) =>
            test.resultSchema?.fields?.length ? `${test.resultSchema.fields.length} fields` : 'Notes only',
        },
        { key: 'price', header: 'Price', className: 'tabular-nums text-ink', cell: (test) => formatUGX(test.price) },
        { key: 'status', header: 'Status', cell: (test) => <CatalogueStatusPill active={test.isActive} /> },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (test) => (
            <CatalogueRowActions entry={test} onToggleActive={onToggleActive} onEdit={onEdit} onDelete={onDelete} />
          ),
        },
      ]}
    />
  );
}
