'use client';

import { FaPlus } from 'react-icons/fa';
import { Button, Pagination } from '@/components';
import { SearchBox } from '@/components/lab/page/lab-filters';
import { useCatalogueEditor } from '@/components/lab/tests/catalogue-editor';
import { ButtonVariantEnum } from '@/enum';
import { usePagedSearch, useProcedureTests } from '@/hooks';
import type { ICreateProcedureTestDto, IProcedureTest, IUpdateProcedureTestDto } from '@/interfaces';
import ProcedureTestDrawer from './procedure-test.drawer';
import ProcedureTestsTable from './procedure-tests-table';

/** The imaging and procedure catalogue: prices, result templates and what can be ordered. */
export default function ProcedureTestsTab() {
  const list = usePagedSearch('catalogueTestsPage');
  const { tests, pagination, isLoading, createTest, updateTest, removeTest } = useProcedureTests({
    page: list.page,
    search: list.debouncedSearch,
  });
  const editor = useCatalogueEditor<IProcedureTest, ICreateProcedureTestDto | IUpdateProcedureTestDto>({
    noun: 'Entry',
    save: (payload, id) => (id ? updateTest(id, payload) : createTest(payload as ICreateProcedureTestDto)),
    setActive: (id, isActive) => updateTest(id, { isActive }),
    remove: removeTest,
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <SearchBox value={list.search} placeholder="Search code or name" onChange={list.setSearch} />
        <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={editor.add}>
          <FaPlus className="text-xs" /> New entry
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
        <ProcedureTestsTable
          tests={tests}
          searching={Boolean(list.debouncedSearch)}
          onAdd={editor.add}
          onEdit={editor.edit}
          onDelete={editor.remove}
          onToggleActive={editor.toggleActive}
        />
        <Pagination {...pagination} loading={isLoading} onPageChange={list.setPage} label="Catalogue pages" />
      </div>
      <ProcedureTestDrawer mode={editor.mode} test={editor.selected} onClose={editor.close} onSave={editor.save} />
    </div>
  );
}
