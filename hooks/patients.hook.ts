'use client';

import useSWR from 'swr';
import { PatientEndpointEnum } from '@/enum';
import patientsService from '@/helpers/patients.service';
import type { IPatient, IPatientFilters, IUpdatePatientDto } from '@/interfaces';
import { keyStartsWith, useCrudList } from './use-crud-list';

/**
 * Server-side patient search and paging. Pass `enabled: false` to skip the request
 * (e.g. until the user has typed something).
 */
export function usePatients(filters: IPatientFilters = {}, { enabled = true }: { enabled?: boolean } = {}) {
  const list = useCrudList(patientsService, filters, {
    invalidates: keyStartsWith(PatientEndpointEnum.BASE),
    enabled,
  });
  return {
    patients: list.items,
    total: list.total,
    page: list.pagination.page,
    limit: list.pagination.limit,
    hasNextPage: list.pagination.hasNextPage,
    isLoading: list.isLoading,
    isValidating: list.isValidating,
    error: list.error,
    createPatient: list.create,
    updatePatient: list.update,
    replacePatient: (id: string, dto: IUpdatePatientDto) => list.thenInvalidate(patientsService.replace(id, dto)),
    removePatient: list.remove,
  };
}

export function usePatient(id: string | null | undefined) {
  const key = id ? `${PatientEndpointEnum.BASE}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IPatient>(key);
  return { patient: data, isLoading, error, mutate };
}
