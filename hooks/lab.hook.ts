'use client';

import useSWR from 'swr';
import { keyStartsWith, useCrudList } from './use-crud-list';
import { LabEndpointEnum, ServiceEndpointEnum } from '@/enum';
import { labOrdersService, labTestsService } from '@/helpers/lab.service';
import { asList } from './utils';
import type {
  ILabOrder,
  ILabOrderFilters,
  ILabTest,
  ILabTestFilters,
  IPageQuery,
  IPagination,
  IUpdateLabOrderItemDto,
} from '@/interfaces';
import { pageInfo } from '@/helpers/pagination';

const isLabKey = (key: unknown) => typeof key === 'string' && key.startsWith('/lab');

export function useLabTests(filters: ILabTestFilters = {}) {
  const list = useCrudList(labTestsService, filters, {
    invalidates: keyStartsWith('/lab', ServiceEndpointEnum.PRICE_LIST),
  });
  return {
    tests: list.items,
    total: list.total,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createTest: list.create,
    updateTest: list.update,
    removeTest: list.remove,
  };
}

export function useLabTest(id: string | null | undefined) {
  const key = id ? `${LabEndpointEnum.TESTS}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<ILabTest>(key);
  return { test: data, isLoading, error, mutate };
}

export function useLabOrders(filters: ILabOrderFilters = {}, { enabled = true }: { enabled?: boolean } = {}) {
  const list = useCrudList(labOrdersService, filters, { invalidates: isLabKey, enabled });
  return {
    orders: list.items,
    total: list.total,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createOrder: list.create,
    updateOrder: list.update,
    cancelOrder: (id: string, reason?: string) => list.thenInvalidate(labOrdersService.cancel(id, reason)),
    updateItem: (orderId: string, itemId: string, dto: IUpdateLabOrderItemDto) =>
      list.thenInvalidate(labOrdersService.updateItem(orderId, itemId, dto)),
  };
}

export function useLabOrder(id: string | null | undefined) {
  const key = id ? `${LabEndpointEnum.ORDERS}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<ILabOrder>(key);
  return { order: data, isLoading, error, mutate };
}

/** One page of the patient's history, newest first. */
export function useLabOrdersByPatient(patientId: string | null | undefined, query: IPageQuery = {}) {
  const key = patientId ? labOrdersService.buildByPatientUrl(patientId, query) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<ILabOrder>>(key, { keepPreviousData: true });
  return { orders: data?.items ?? [], pagination: pageInfo(data, query.limit), isLoading, error, mutate };
}

export function useLabOrdersByConsultation(consultationId: string | null | undefined) {
  const key = consultationId ? labOrdersService.buildByConsultationUrl(consultationId) : null;
  const { data, error, isLoading, mutate } = useSWR<unknown>(key, { refreshInterval: 15_000 });
  return { orders: asList<ILabOrder>(data), isLoading, error, mutate };
}
