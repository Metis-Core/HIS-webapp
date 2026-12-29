'use client';

import useSWR from 'swr';
import { keyStartsWith, usePagedList } from './use-crud-list';
import { PharmacyEndpointEnum } from '@/enum';
import pharmacyService from '@/helpers/pharmacy.service';
import { asList } from './utils';
import type {
  ICloseRemainingDto,
  ICreatePrescriptionDto,
  IDispense,
  IDispensePrescriptionDto,
  IPageQuery,
  IPagination,
  IPrescription,
  IPrescriptionFilters,
} from '@/interfaces';
import { pageInfo } from '@/helpers/pagination';

export function usePrescriptions(filters: IPrescriptionFilters = {}, { enabled = true }: { enabled?: boolean } = {}) {
  const list = usePagedList<IPrescription>(
    enabled ? pharmacyService.buildListUrl(filters) : null,
    filters.limit,
    keyStartsWith('/pharmacy', '/inventory'),
  );
  return {
    prescriptions: list.items,
    total: list.total,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createPrescription: (dto: ICreatePrescriptionDto) => list.thenInvalidate(pharmacyService.create(dto)),
    cancelPrescription: (id: string, reason?: string) => list.thenInvalidate(pharmacyService.cancel(id, reason)),
    dispensePrescription: (id: string, dto: IDispensePrescriptionDto) =>
      list.thenInvalidate(pharmacyService.dispense(id, dto)),
    closeRemaining: (id: string, dto: ICloseRemainingDto) =>
      list.thenInvalidate(pharmacyService.closeRemaining(id, dto)),
  };
}

export function usePrescription(id: string | null | undefined) {
  const key = id ? `${PharmacyEndpointEnum.PRESCRIPTIONS}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IPrescription>(key);
  return { prescription: data, isLoading, error, mutate };
}

/** One page of the patient's history, newest first. */
export function usePrescriptionsByPatient(patientId: string | null | undefined, query: IPageQuery = {}) {
  const key = patientId ? pharmacyService.buildByPatientUrl(patientId, query) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<IPrescription>>(key, { keepPreviousData: true });
  return { prescriptions: data?.items ?? [], pagination: pageInfo(data, query.limit), isLoading, error, mutate };
}

export function usePrescriptionsByConsultation(consultationId: string | null | undefined) {
  const key = consultationId ? pharmacyService.buildListUrl({ consultationId, limit: 100 }) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<IPrescription>>(key, { refreshInterval: 15_000 });
  return { prescriptions: data?.items ?? [], isLoading, error, mutate };
}

export function usePrescriptionDispenses(id: string | null | undefined) {
  const key = id ? `${PharmacyEndpointEnum.PRESCRIPTIONS}/${id}/dispenses` : null;
  const { data, error, isLoading, mutate } = useSWR<unknown>(key);
  return { dispenses: asList<IDispense>(data), isLoading, error, mutate };
}
