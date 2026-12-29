'use client';

import { FaPlus } from 'react-icons/fa';
import { Button, Pagination } from '@/components';
import { ButtonVariantEnum } from '@/enum';
import { useLabTests, usePagedSearch } from '@/hooks';
import type { ICreateLabTestDto, ILabTest, IUpdateLabTestDto } from '@/interfaces';
import { useCatalogueEditor } from '../tests/catalogue-editor';
import LabTestDrawer from '../tests/lab-test.drawer';
import { SearchBox } from './lab-filters';
import TestsTable from './tests-table';

/** L4: the catalogue, searchable by code, abbreviation or name; admins edit it. */
export default function TestsTab({ canManage }: { canManage: boolean }) {
  const list = usePagedSearch('testsPage');
  const { tests, pagination, isLoading, createTest, updateTest, removeTest } = useLabTests({
    page: list.page,
    search: list.debouncedSearch,
  });
  const editor = useCatalogueEditor<ILabTest, ICreateLabTestDto | IUpdateLabTestDto>({
    noun: 'Test',
    save: (payload, id) => (id ? updateTest(id, payload) : createTest(payload as ICreateLabTestDto)),
    setActive: (id, isActive) => updateTest(id, { isActive }),
    remove: removeTest,
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <SearchBox value={list.search} placeholder="Search code, abbreviation or name" onChange={list.setSearch} />
        {canManage && (
          <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={editor.add}>
            <FaPlus className="text-xs" /> New test
          </Button>
        )}
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
        <TestsTable
          tests={tests}
          searching={Boolean(list.debouncedSearch)}
          canManage={canManage}
          onAdd={editor.add}
          onEdit={editor.edit}
          onDelete={editor.remove}
          onToggleActive={editor.toggleActive}
        />
        <Pagination {...pagination} loading={isLoading} onPageChange={list.setPage} label="Lab test pages" />
      </div>
      <LabTestDrawer mode={editor.mode} test={editor.selected} onClose={editor.close} onSave={editor.save} />
    </div>
  );
}
