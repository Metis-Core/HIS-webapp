'use client';

import { useState } from 'react';
import { FaDownload, FaFlask } from 'react-icons/fa';
import { toast } from 'sonner';
import { Button, EmptyState, Pagination } from '@/components';
import DataTable from '@/components/tables/data-table';
import { ButtonVariantEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { todayInput } from '@/helpers/format';
import { labWorkService } from '@/helpers/lab-work.service';
import { useLabReport, useUrlPage } from '@/hooks';
import type { ILabReportFilters, ILabTest } from '@/interfaces';
import ReportFilters, { AGE_BAND_LABEL } from './report-filters';

const firstOfMonth = () => `${todayInput().slice(0, 8)}01`;

/** L11: verified results by test, sex and age band, with CSV export of the same filters. */
export default function ReportsTab() {
  const [page, setPage] = useUrlPage('reportsPage');
  const [filters, setFilters] = useState<ILabReportFilters>(() => ({ from: firstOfMonth() }));
  const [test, setTest] = useState<ILabTest | null>(null);
  const [exporting, setExporting] = useState(false);
  const { rows, pagination, isLoading } = useLabReport({ ...filters, page });

  const change = (next: ILabReportFilters, nextTest: ILabTest | null) => {
    setFilters(next);
    setTest(nextTest);
    setPage(1);
  };
  const exportCsv = async () => {
    setExporting(true);
    try {
      await labWorkService.exportReport(filters);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Couldn't export — retry"));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <ReportFilters value={filters} test={test} onChange={change} />
        <Button type="button" variant={ButtonVariantEnum.SECONDARY} loading={exporting} onClick={exportCsv}>
          <FaDownload className="text-xs" /> Export CSV
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
        <DataTable
          caption="Verified results by test, sex and age band"
          rows={rows}
          rowKey={(r) => `${r.testId}-${r.gender}-${r.ageBand}`}
          empty={<EmptyState message="No verified results for these filters" icon={FaFlask} />}
          columns={[
            {
              key: 'test',
              header: 'Test',
              cell: (r) => (
                <>
                  <span className="font-mono text-xs">{r.testCode}</span> {r.testName}
                </>
              ),
            },
            { key: 'sex', header: 'Sex', className: 'capitalize', cell: (r) => r.gender },
            { key: 'ageBand', header: 'Age band', cell: (r) => (r.ageBand ? AGE_BAND_LABEL[r.ageBand] : 'Unknown') },
            { key: 'total', header: 'Total', align: 'right', className: 'tabular-nums', cell: (r) => r.total },
            { key: 'abnormal', header: 'Abnormal', align: 'right', className: 'tabular-nums', cell: (r) => r.abnormal },
            { key: 'critical', header: 'Critical', align: 'right', className: 'tabular-nums', cell: (r) => r.critical },
          ]}
        />
        <Pagination {...pagination} loading={isLoading} onPageChange={setPage} label="Lab report pages" />
      </div>
    </div>
  );
}
