import { FaFlask } from 'react-icons/fa';
import { EmptyState } from '@/components';
import DataTable from '@/components/tables/data-table';
import { formatUGX } from '@/helpers/format';
import type { ILabTest } from '@/interfaces';
import { CatalogueRowActions, CatalogueStatusPill } from '../tests/catalogue-editor';

interface TestsTableProps {
  tests: ILabTest[];
  searching: boolean;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (t: ILabTest) => void;
  onDelete: (t: ILabTest) => void;
  onToggleActive: (t: ILabTest) => void;
}

export default function TestsTable({
  tests,
  searching,
  canManage,
  onAdd,
  onEdit,
  onDelete,
  onToggleActive,
}: TestsTableProps) {
  return (
    <DataTable
      caption="Lab test catalogue"
      rows={tests}
      rowKey={(t) => t.id}
      empty={
        searching ? (
          <EmptyState message="No lab tests match your search" icon={FaFlask} />
        ) : (
          <EmptyState
            message="No lab tests yet"
            icon={FaFlask}
            actionLabel={canManage ? 'Add first test' : undefined}
            onAction={canManage ? onAdd : undefined}
          />
        )
      }
      columns={[
        {
          key: 'code',
          header: 'Code',
          className: 'font-mono text-xs text-ink',
          cell: (t) => (
            <>
              {t.code}
              {t.abbreviation && <div className="font-sans text-ink-muted">{t.abbreviation}</div>}
            </>
          ),
        },
        { key: 'name', header: 'Name', className: 'font-medium text-ink', cell: (t) => t.name },
        { key: 'category', header: 'Category', className: 'capitalize text-ink-muted', cell: (t) => t.category },
        { key: 'sample', header: 'Sample', className: 'capitalize text-ink-muted', cell: (t) => t.sampleType },
        {
          key: 'template',
          header: 'Template',
          className: 'text-xs text-ink-muted',
          cell: (t) => (t.resultSchema?.fields?.length ? `${t.resultSchema.fields.length} fields` : 'Single result'),
        },
        { key: 'price', header: 'Price', className: 'tabular-nums text-ink', cell: (t) => formatUGX(t.price) },
        { key: 'status', header: 'Status', cell: (t) => <CatalogueStatusPill active={t.isActive} /> },
        canManage && {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          cell: (t) => (
            <CatalogueRowActions entry={t} onToggleActive={onToggleActive} onEdit={onEdit} onDelete={onDelete} />
          ),
        },
      ]}
    />
  );
}
