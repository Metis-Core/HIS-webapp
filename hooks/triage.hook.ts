'use client';

import useSWR from 'swr';
import { TriageEndpointEnum, TriageStatusEnum } from '@/enum';
import { pageInfo } from '@/helpers/pagination';
import triageService from '@/helpers/triage.service';
import type { IPageQuery, IPagination, ITriage, ITriageFilters } from '@/interfaces';
import { keyStartsWith, useCrudList } from './use-crud-list';
import { asList } from './utils';

const isTriageOrQueueKey = keyStartsWith(TriageEndpointEnum.BASE, '/visits');

export function useTriage(filters: ITriageFilters = {}) {
  const list = useCrudList(triageService, filters, { invalidates: isTriageOrQueueKey });
  return {
    triages: list.items,
    total: list.total,
    pagination: list.pagination,
    page: list.pagination.page,
    limit: list.pagination.limit,
    isLoading: list.isLoading,
    error: list.error,
    createTriage: list.create,
    updateTriage: list.update,
    removeTriage: list.remove,
  };
}

export function useTriageItem(id: string | null | undefined) {
  const key = id ? `${TriageEndpointEnum.BASE}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<ITriage>(key);
  return { triage: data, isLoading, error, mutate };
}

export function useTriageQueue(status?: TriageStatusEnum) {
  const key = triageService.buildQueueUrl(status);
  const { data, error, isLoading, mutate } = useSWR<unknown>(key);
  return { queue: asList<ITriage>(data), isLoading, error, mutate };
}

/** One page of the patient's history, newest first. */
export function useTriageByPatient(patientId: string | null | undefined, query: IPageQuery = {}) {
  const key = patientId ? triageService.buildByPatientUrl(patientId, query) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<ITriage>>(key, { keepPreviousData: true });
  return { triages: data?.items ?? [], pagination: pageInfo(data, query.limit), isLoading, error, mutate };
}
