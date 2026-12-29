'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FaPlus, FaProcedures, FaUserInjured } from 'react-icons/fa';
import { format } from 'date-fns';
import { Button, DataTable, Pagination, PatientDrawer, Tabs } from '@/components';
import CheckInDrawer from '@/components/check-in/check-in.drawer';
import TriageWorkspace from '@/components/queue/triage-workspace';
import { ButtonVariantEnum, ModalDrawerModeEnum } from '@/enum';
import type { IPatientFilters, PatientFormValues } from '@/interfaces';
import type { IPatient } from '@/interfaces/patient.interface';
import { patientFullName } from '@/data/patients';
import { extractErrorMessage } from '@/helpers/errors';
import { toPatientPayload } from '@/helpers/patients.service';
import { roleInGroup } from '@/helpers/role-groups';
import { toastPromise } from '@/helpers/toast';
import { useDebouncedValue, usePatients, useUrlPage } from '@/hooks';
import { useAuth, useConfirm } from '@/providers';
import PatientsFilter, { type PatientsFilterValue } from './components/filter';
import { patientColumns } from './components/patient-columns';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

type PatientsTab = 'registry' | 'triage';

const initialFilters: PatientsFilterValue = {
  search: '',
  type: null,
  dateActive: false,
  range: {
    startDate: undefined,
    endDate: undefined,
    key: 'selection',
  },
};

/** Translates the filter bar into API query parameters (search, type and registration dates run server-side). */
function toQuery(filters: PatientsFilterValue, search: string, page: number): IPatientFilters {
  const hasRange = filters.dateActive && filters.range.startDate && filters.range.endDate;
  return {
    page,
    limit: PAGE_SIZE,
    search: search.trim() || undefined,
    type: filters.type ?? undefined,
    registeredFrom: hasRange ? format(filters.range.startDate!, 'yyyy-MM-dd') : undefined,
    registeredTo: hasRange ? format(filters.range.endDate!, 'yyyy-MM-dd') : undefined,
  };
}

export default function PatientsPage() {
  return (
    <Suspense>
      <PatientsView />
    </Suspense>
  );
}

function PatientsView() {
  const { effectiveRole } = useAuth();
  const confirm = useConfirm();
  const searchParams = useSearchParams();
  const canTriage = roleInGroup(effectiveRole, 'FRONT_DESK_CLINICAL');
  // Registering and editing patients is front desk and clinical work; others only read records.
  const canEdit = roleInGroup(effectiveRole, 'FRONT_DESK_CLINICAL');
  const canDelete = roleInGroup(effectiveRole, 'ADMINS');
  const canCheckIn = roleInGroup(effectiveRole, 'CHECK_IN_STAFF');
  // One guided step (R8): a newly registered patient goes straight to the check-in receipt.
  const [checkInPatient, setCheckInPatient] = useState<IPatient | null>(null);
  const [tab, setTab] = useState<PatientsTab>(searchParams.get('tab') === 'triage' ? 'triage' : 'registry');
  const [drawerMode, setDrawerMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selected, setSelected] = useState<IPatient | null>(null);
  const [filters, setFilters] = useState<PatientsFilterValue>(initialFilters);
  const [page, setPage] = useUrlPage();
  const search = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);

  const query = useMemo(() => toQuery(filters, search, page), [filters, search, page]);
  const {
    patients,
    total,
    limit,
    hasNextPage,
    isLoading,
    isValidating,
    error,
    createPatient,
    updatePatient,
    removePatient,
  } = usePatients(query);

  const changeFilters = (next: PatientsFilterValue) => {
    setFilters(next);
    setPage(1);
  };

  const openAdd = () => {
    setSelected(null);
    setDrawerMode(ModalDrawerModeEnum.ADD);
  };

  const openEdit = (patient: IPatient) => {
    setSelected(patient);
    setDrawerMode(ModalDrawerModeEnum.EDIT);
  };

  const closeDrawer = () => {
    setDrawerMode(null);
    setSelected(null);
  };

  const handleDelete = async (patient: IPatient) => {
    const ok = await confirm({
      title: `Archive ${patientFullName(patient)}?`,
      message: 'Their clinical records are kept.',
      confirmLabel: 'Archive patient',
      danger: true,
    });
    if (!ok) return;
    await toastPromise(removePatient(patient.id), {
      loading: 'Archiving patient…',
      success: 'Patient archived',
      error: "Couldn't archive — retry",
    });
  };

  const handleSave = async (values: PatientFormValues) => {
    const payload = toPatientPayload(values);

    if (drawerMode === ModalDrawerModeEnum.ADD) {
      const result = await toastPromise(createPatient(payload), {
        loading: 'Registering patient…',
        success: canCheckIn ? 'Patient registered — confirm check-in' : 'Patient registered',
        error: "Couldn't register — retry",
      });
      if (!result.ok) return false;
      if (canCheckIn) setCheckInPatient(result.value);
    } else if (drawerMode === ModalDrawerModeEnum.EDIT && selected) {
      const result = await toastPromise(updatePatient(selected.id, payload), {
        loading: 'Saving patient…',
        success: 'Patient updated',
        error: "Couldn't save — retry",
      });
      if (!result.ok) return false;
    }
    closeDrawer();
    return true;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-ink-muted">
            {canEdit ? 'Register, search, check in and triage patients.' : 'Search patients and read their records.'}
          </p>
        </div>
        {canEdit && (
          <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={openAdd}>
            <FaPlus className="text-xs" />
            New patient
          </Button>
        )}
      </div>

      {canTriage && (
        <Tabs<PatientsTab>
          tabs={[
            { id: 'registry', label: 'All patients', icon: FaUserInjured },
            { id: 'triage', label: 'Triage & check-in', icon: FaProcedures },
          ]}
          active={tab}
          onChange={setTab}
        />
      )}

      {canTriage && tab === 'triage' ? (
        <TriageWorkspace />
      ) : (
        <>
          <PatientsFilter value={filters} onChange={changeFilters} />

          <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
            <DataTable
              rows={patients}
              rowKey={(patient) => patient.id}
              rowClassName={() => 'group transition hover:bg-surface'}
              columns={patientColumns({
                onEdit: canEdit ? openEdit : undefined,
                onDelete: canDelete ? handleDelete : undefined,
              })}
              empty={
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-ink-muted">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface">
                      <FaUserInjured className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-ink">
                      {isLoading ? 'Loading patients…' : error ? "Couldn't load patients" : 'No patients found'}
                    </p>
                    <p className="text-xs">
                      {error
                        ? extractErrorMessage(error)
                        : canEdit
                          ? 'Try adjusting your filters or add a new patient.'
                          : 'Try adjusting your filters.'}
                    </p>
                  </div>
                </div>
              }
            />
            <Pagination
              page={page}
              limit={limit}
              total={total}
              hasNextPage={hasNextPage}
              loading={isValidating}
              onPageChange={setPage}
            />
          </div>
        </>
      )}

      <CheckInDrawer open={Boolean(checkInPatient)} patient={checkInPatient} onClose={() => setCheckInPatient(null)} />

      <PatientDrawer mode={drawerMode} patient={selected} onClose={closeDrawer} onSave={handleSave} onEdit={openEdit} />
    </div>
  );
}
