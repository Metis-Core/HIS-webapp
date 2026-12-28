'use client';

import { useState } from 'react';
import { FaFileInvoiceDollar } from 'react-icons/fa';
import { EmptyState, Input, Pagination } from '@/components';
import Segmented from '@/components/inputs/segmented';
import DataTable from '@/components/tables/data-table';
import { InvoiceStatusEnum } from '@/enum';
import { useInvoices, usePagedSearch } from '@/hooks';
import { formatDateTime, formatUGX } from '@/helpers/format';
import { InvoiceStatusPill } from './billing-pills';
import InvoiceDrawer from './invoice.drawer';

type StatusFilter = 'open' | 'all' | InvoiceStatusEnum.PAID;

const OPEN_STATUSES = [InvoiceStatusEnum.UNPAID, InvoiceStatusEnum.PARTIALLY_PAID];
const FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'open', label: 'Open' },
  { value: InvoiceStatusEnum.PAID, label: 'Paid' },
  { value: 'all', label: 'All' },
];

const statusesFor = (filter: StatusFilter) =>
  filter === 'open' ? OPEN_STATUSES : filter === 'all' ? undefined : [InvoiceStatusEnum.PAID];

export default function InvoicesTab({ canVoid }: { canVoid: boolean }) {
  const { page, setPage, search, setSearch, debouncedSearch } = usePagedSearch('invoicePage');
  const [filter, setFilter] = useState<StatusFilter>('open');
  const [selected, setSelected] = useState<string | null>(null);
  const { invoices, pagination } = useInvoices({ page, search: debouncedSearch, status: statusesFor(filter) });

  const changeFilter = (next: StatusFilter) => {
    setFilter(next);
    if (page !== 1) setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Input
          className="w-72"
          placeholder="Search invoice no., patient name or MRN"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="w-64">
          <Segmented options={FILTERS} value={filter} onChange={changeFilter} />
        </div>
      </div>

      {invoices.length === 0 ? (
        <EmptyState message="No invoices match" icon={FaFileInvoiceDollar} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
          <DataTable
            caption="Invoices"
            rows={invoices}
            rowKey={(invoice) => invoice.id}
            onRowClick={(invoice) => setSelected(invoice.id)}
            columns={[
              {
                key: 'number',
                header: 'Invoice',
                className: 'font-medium text-ink',
                cell: (invoice) => (
                  <button type="button" onClick={() => setSelected(invoice.id)} className="text-left">
                    {invoice.number}
                  </button>
                ),
              },
              {
                key: 'patient',
                header: 'Patient',
                className: 'text-ink',
                cell: (invoice) => (
                  <>
                    {invoice.patient ? `${invoice.patient.firstName} ${invoice.patient.lastName}` : '—'}
                    <span className="block text-xs text-ink-muted">{invoice.patient?.mrn}</span>
                  </>
                ),
              },
              {
                key: 'issued',
                header: 'Issued',
                className: 'text-xs text-ink-muted',
                cell: (invoice) => formatDateTime(invoice.createdAt),
              },
              {
                key: 'total',
                header: 'Total',
                align: 'right',
                className: 'tabular-nums text-ink',
                cell: (invoice) => formatUGX(invoice.total),
              },
              {
                key: 'balance',
                header: 'Balance',
                align: 'right',
                className: 'tabular-nums text-ink',
                cell: (invoice) => formatUGX(Math.max(invoice.total - invoice.paid, 0)),
              },
              { key: 'status', header: 'Status', cell: (invoice) => <InvoiceStatusPill status={invoice.status} /> },
            ]}
          />
          <Pagination {...pagination} onPageChange={setPage} label="Invoice pages" />
        </div>
      )}

      <InvoiceDrawer invoiceId={selected} onClose={() => setSelected(null)} canVoid={canVoid} />
    </div>
  );
}
