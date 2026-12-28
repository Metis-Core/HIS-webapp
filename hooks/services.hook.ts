'use client';

import useSWR from 'swr';
import { ServiceEndpointEnum } from '@/enum';
import servicesService from '@/helpers/services.service';
import type { IService, IServiceFilters } from '@/interfaces';
import { keyStartsWith, useCrudList } from './use-crud-list';

const isServiceKey = keyStartsWith(ServiceEndpointEnum.BASE, ServiceEndpointEnum.PRICE_LIST);

export function useServices(filters: IServiceFilters = {}) {
  const list = useCrudList(servicesService, filters, { invalidates: isServiceKey });
  return {
    services: list.items,
    total: list.total,
    pagination: list.pagination,
    page: list.pagination.page,
    limit: list.pagination.limit,
    isLoading: list.isLoading,
    error: list.error,
    createService: list.create,
    updateService: list.update,
    removeService: list.remove,
  };
}

export function useService(id: string | null | undefined) {
  const key = id ? `${ServiceEndpointEnum.BASE}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IService>(key);
  return { service: data, isLoading, error, mutate };
}
