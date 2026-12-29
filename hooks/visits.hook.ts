'use client';

import useSWR, { useSWRConfig } from 'swr';
import { keyStartsWith, useCrudList } from './use-crud-list';
import { DepartmentEnum, VisitEndpointEnum } from '@/enum';
import visitsService from '@/helpers/visits.service';
import type {
  IActiveVisit,
  IPagination,
  IQueueEntryRecord,
  IUpdateVisitDto,
  IVisitFilters,
  IVisitRecord,
  IVisitTimeline,
} from '@/interfaces';
import { pageInfo } from '@/helpers/pagination';

const isVisitKey = (key: unknown) => typeof key === 'string' && key.startsWith(VisitEndpointEnum.BASE);

const QUEUE_PREFIXES = [VisitEndpointEnum.BASE, '/triage', '/lab', '/pharmacy', '/doctors'];
const QUEUE_REFRESH_MS = 15_000;

/** Refreshes every cached queue, board and list a patient moving between stages can change. */
export function useRefreshQueues() {
  const { mutate } = useSWRConfig();
  return () => mutate((key) => typeof key === 'string' && QUEUE_PREFIXES.some((prefix) => key.startsWith(prefix)));
}

/** Visit history, newest first; filter by patient, status or visit type. */
export function useVisits(filters: IVisitFilters = {}) {
  const list = useCrudList(visitsService, filters, { invalidates: keyStartsWith(VisitEndpointEnum.BASE) });
  return {
    visits: list.items,
    total: list.total,
    pagination: list.pagination,
    page: list.pagination.page,
    limit: list.pagination.limit,
    isLoading: list.isLoading,
    isValidating: list.isValidating,
    error: list.error,
    createVisit: list.create,
    updateVisit: (id: string, dto: IUpdateVisitDto) => list.thenInvalidate(visitsService.replace(id, dto)),
  };
}

export function useVisit(id: string | null | undefined) {
  const key = id ? `${VisitEndpointEnum.BASE}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IVisitRecord>(key);
  return { visit: data, isLoading, error, mutate };
}

/** The patient's open visit: `undefined` while loading, `null` when they have none. */
export function useActiveVisit(patientId: string | null | undefined) {
  const key = patientId ? visitsService.buildActiveVisitUrl(patientId) : null;
  const { data, error, isLoading, mutate } = useSWR<IActiveVisit | null>(key);
  return { visit: data, isLoading, error, mutate };
}

/** Each stage of one visit with when the patient was ready, how long they waited, and who saw them. */
export function useVisitTimeline(visitId: string | null | undefined) {
  const key = visitId ? `${VisitEndpointEnum.BASE}/${visitId}/timeline` : null;
  const { data, error, isLoading, mutate } = useSWR<IVisitTimeline>(key);
  return { timeline: data, isLoading, error, mutate };
}

export function useVisitQueues(filters: IVisitFilters = {}) {
  const url = visitsService.buildQueuesUrl(filters);
  const { data, error, isLoading, mutate } = useSWR<IPagination<IVisitRecord>>(url, { keepPreviousData: true });
  return {
    visits: data?.items ?? [],
    total: data?.total ?? 0,
    pagination: pageInfo(data, filters.limit),
    isLoading,
    error,
    mutate,
  };
}

export function useDepartmentQueue(department: DepartmentEnum | null | undefined) {
  const { mutate: globalMutate } = useSWRConfig();
  const key = department ? visitsService.buildDepartmentQueueUrl(department) : null;
  const fetcher = () => visitsService.listDepartmentQueue(department as DepartmentEnum);
  const { data, error, isLoading, mutate } = useSWR<IQueueEntryRecord[]>(key, key ? fetcher : null, {
    refreshInterval: QUEUE_REFRESH_MS,
    revalidateOnFocus: true,
  });

  const invalidate = () => globalMutate(isVisitKey);

  const call = async (id: string) => {
    const entry = await visitsService.callEntry(id);
    await mutate();
    await invalidate();
    return entry;
  };
  const start = async (id: string) => {
    const entry = await visitsService.startEntry(id);
    await mutate();
    await invalidate();
    return entry;
  };
  const complete = async (id: string, notes?: string) => {
    const result = await visitsService.completeEntry(id, notes);
    await mutate();
    await invalidate();
    return result;
  };
  const skip = async (id: string, notes?: string) => {
    const result = await visitsService.skipEntry(id, notes);
    await mutate();
    await invalidate();
    return result;
  };

  const remove = async (id: string) => {
    await visitsService.deleteEntry(id);
    await mutate();
    await invalidate();
  };

  return {
    entries: data ?? [],
    isLoading,
    error,
    mutate,
    call,
    start,
    complete,
    skip,
    remove,
  };
}
