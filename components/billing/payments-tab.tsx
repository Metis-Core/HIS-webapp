'use client';

import { useState } from 'react';
import { FaMoneyBillWave } from 'react-icons/fa';
import { EmptyState, Input, Pagination } from '@/components';
import Segmented from '@/components/inputs/segmented';
import DataTable from '@/components/tables/data-table';
import { PaymentMethodEnum } from '@/enum';
import { useUrlPage, usePayments } from '@/hooks';
import { METHOD_LABEL } from './billing-format';
import { formatDateTime, formatUGX, todayInput } from '@/helpers/format';
import { PaymentStatusPill } from './billing-pills';
import InvoiceDrawer from './invoice.drawer';

type MethodFilter = 'all' | PaymentMethodEnum;

const METHODS: Array<{ value: MethodFilter; label: string }> = [
  { value: 'all', label: 'All' },
  ...Object.values(PaymentMethodEnum).map((value) => ({ value, label: METHOD_LABEL[value] })),
];

export default function PaymentsTab({ canVoid }: { canVoid: boolean }) {
  const [page, setPage] = useUrlPage('paymentPage');
  const [method, setMethod] = useState<MethodFilter>('all');
  const [from, setFrom] = useState(todayInput());
  const [to, setTo] = useState(todayInput());
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const { payments, pagination } = usePayments({
    page,
    method: method === 'all' ? undefined : method,
    from: from || undefined,
    to: to || undefined,
  });

  const reset = () => page !== 1 && setPage(1);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-40">
          <Input
            type="date"
            label="From"
            value={from}
            max={to || undefined}
            onChange={(e) => {
              setFrom(e.target.value);
              reset();
            }}
          />
        </div>
        <div className="w-40">
          <Input
            type="date"
            label="To"
            value={to}
            min={from || undefined}
            onChange={(e) => {
              setTo(e.target.value);
              reset();
            }}
          />
        </div>
        <div className="max-w-xl flex-1">
          <Segmented
            options={METHODS}
            value={method}
            onChange={(next) => {
              setMethod(next);
              reset();
            }}
          />
        </div>
      </div>

      {payments.length === 0 ? (
        <EmptyState message="No payments in this period" icon={FaMoneyBillWave} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
          <DataTable
            caption="Payments"
            rows={payments}
            rowKey={(payment) => payment.id}
            onRowClick={(payment) => setInvoiceId(payment.invoiceId)}
            columns={[
              {
                key: 'receipt',
                header: 'Receipt',
                className: 'font-medium text-ink',
                cell: (payment) => (
                  <button type="button" onClick={() => setInvoiceId(payment.invoiceId)} className="text-left">
                    {payment.receiptNumber}
                  </button>
                ),
              },
              {
                key: 'patient',
                header: 'Patient',
                className: 'text-ink',
                cell: (payment) =>
                  payment.invoice?.patient
                    ? `${payment.invoice.patient.firstName} ${payment.invoice.patient.lastName}`
                    : '—',
              },
              {
                key: 'method',
                header: 'Method',
                className: 'text-ink-muted',
                cell: (payment) => (
                  <>
                    {METHOD_LABEL[payment.method]}
                    {payment.reference && <span className="block text-xs">{payment.reference}</span>}
                  </>
                ),
              },
              {
                key: 'received',
                header: 'Received',
                className: 'text-xs text-ink-muted',
                cell: (payment) => (
                  <>
                    {formatDateTime(payment.receivedAt)}
                    <span className="block">{payment.receivedBy?.username}</span>
                  </>
                ),
              },
              {
                key: 'amount',
                header: 'Amount',
                align: 'right',
                className: 'tabular-nums text-ink',
                cell: (payment) => formatUGX(payment.amount),
              },
              { key: 'status', header: 'Status', cell: (payment) => <PaymentStatusPill status={payment.status} /> },
            ]}
          />
          <Pagination {...pagination} onPageChange={setPage} label="Payment pages" />
        </div>
      )}

      <InvoiceDrawer invoiceId={invoiceId} onClose={() => setInvoiceId(null)} canVoid={canVoid} />
    </div>
  );
}
