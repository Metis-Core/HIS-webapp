'use client';

import useSWR from 'swr';
import { useCrudList } from './use-crud-list';
import { ConsultationEndpointEnum } from '@/enum';
import consultationsService from '@/helpers/consultations.service';
import { asList } from './utils';
import type {
  ICancelConsultationDto,
  ICompleteConsultationDto,
  IConsultation,
  IConsultationAddendum,
  IConsultationFilters,
  IPageQuery,
  IPagination,
} from '@/interfaces';
import { pageInfo } from '@/helpers/pagination';

const isConsultationKey = (key: unknown) => typeof key === 'string' && key.startsWith(ConsultationEndpointEnum.BASE);

export function useConsultations(filters: IConsultationFilters = {}) {
  const list = useCrudList(consultationsService, filters, { invalidates: isConsultationKey });
  return {
    consultations: list.items,
    total: list.total,
    pagination: list.pagination,
    page: list.pagination.page,
    limit: list.pagination.limit,
    isLoading: list.isLoading,
    error: list.error,
    createConsultation: list.create,
    updateConsultation: list.update,
    completeConsultation: (id: string, dto: ICompleteConsultationDto = {}) =>
      list.thenInvalidate(consultationsService.complete(id, dto)),
    cancelConsultation: (id: string, dto: ICancelConsultationDto = {}) =>
      list.thenInvalidate(consultationsService.cancel(id, dto)),
    removeConsultation: list.remove,
  };
}

export function useConsultation(id: string | null | undefined) {
  const key = id ? `${ConsultationEndpointEnum.BASE}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IConsultation>(key);
  return { consultation: data, isLoading, error, mutate };
}

/** One page of the patient's history, newest first. */
export function useConsultationsByPatient(patientId: string | null | undefined, query: IPageQuery = {}) {
  const key = patientId ? consultationsService.buildByPatientUrl(patientId, query) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<IConsultation>>(key, { keepPreviousData: true });
  return { consultations: data?.items ?? [], pagination: pageInfo(data, query.limit), isLoading, error, mutate };
}

export function useConsultationsByVisit(visitId: string | null | undefined) {
  const key = visitId ? consultationsService.buildByVisitUrl(visitId) : null;
  const { data, error, isLoading, mutate } = useSWR<unknown>(key);
  return { consultations: asList<IConsultation>(data), isLoading, error, mutate };
}

/** Addenda on a signed consultation, newest first, one page at a time. */
export function useConsultationAddenda(id: string | null | undefined, query: IPageQuery = {}) {
  const key = id ? consultationsService.buildAddendaUrl(id, query) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<IConsultationAddendum>>(key, {
    keepPreviousData: true,
  });
  return { addenda: data?.items ?? [], pagination: pageInfo(data, query.limit), isLoading, error, mutate };
}
